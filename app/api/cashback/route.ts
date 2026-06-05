import { NextResponse } from 'next/server';
import { VERIFIED_OFFERS, TRUSTED_NETWORKS, NETWORK_BY_ID, type CashbackOffer } from '@/lib/cashback';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const APIFY_QUERY = 'best cashback rates Australia Cashrewards ShopBack stores percentage';

// small module-level cache so we don't re-run Apify on every request
let cache: { at: number; offers: CashbackOffer[]; source: string } | null = null;
const TTL = 10 * 60 * 1000;

/** Pull fresh "up to X% at <Store>" rates from trusted sources via Apify's RAG Web Browser. */
async function fetchLiveRates(token: string): Promise<Record<string, number>> {
  const res = await fetch(
    `https://api.apify.com/v2/acts/apify~rag-web-browser/run-sync-get-dataset-items?token=${token}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: APIFY_QUERY, maxResults: 3, outputFormats: ['markdown'] }),
      // keep the request from hanging the route forever
      signal: AbortSignal.timeout(45_000),
    },
  );
  if (!res.ok) throw new Error(`Apify ${res.status}`);
  const items: Array<{ markdown?: string; text?: string }> = await res.json();
  const md = items.map((i) => i.markdown || i.text || '').join('\n');

  // "up to 14% cashback at Crocs Australia", "up to 4% at Myer online", "up to 3.6% at BWS"
  const rates: Record<string, number> = {};
  const re = /up to ([\d.]+)%\s*(?:cashback)?\s*(?:at|with|through)\s+([A-Za-z][\w .&'-]{2,40}?)(?=[,.()]|\s+online|\s+up to|\s+from|$)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    const rate = parseFloat(m[1]);
    const store = m[2].trim().toLowerCase();
    if (rate > 0 && rate < 90) rates[store] = Math.max(rates[store] || 0, rate);
  }
  return rates;
}

/** Optional Claude pass: confirm sources are trustworthy, drop anything risky. */
async function filterScams(offers: CashbackOffer[], key: string): Promise<CashbackOffer[]> {
  const payload = offers.map((o) => ({ id: o.id, store: o.store, network: NETWORK_BY_ID[o.networkId]?.name ?? o.networkId }));
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    signal: AbortSignal.timeout(30_000),
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: [
        {
          type: 'text',
          text: 'You vet cashback offers for an Australian personal-finance app. Australia\'s established, trustworthy cashback networks are Cashrewards, ShopBack, Kickback, Boost Your Super and Grow My Money. Reject offers whose network is an unknown affiliate farm, a scam, or not a recognised cashback platform. Reply ONLY with compact JSON: {"keep":["id",...],"flag":[{"id":"...","reason":"..."}]}.',
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: `Offers:\n${JSON.stringify(payload)}` }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}`);
  const data = await res.json();
  const text: string = data?.content?.[0]?.text ?? '';
  const parsed = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  const keep: string[] = Array.isArray(parsed.keep) ? parsed.keep : offers.map((o) => o.id);
  return offers.filter((o) => keep.includes(o.id));
}

export async function GET() {
  if (cache && Date.now() - cache.at < TTL) {
    return NextResponse.json({ offers: cache.offers, source: cache.source, networks: TRUSTED_NETWORKS, fetchedAt: new Date(cache.at).toISOString(), cached: true });
  }

  let offers: CashbackOffer[] = VERIFIED_OFFERS;
  let source = 'verified-catalog';

  // 1) Apify live rates (only when a token is configured)
  const apifyToken = process.env.APIFY_TOKEN;
  if (apifyToken) {
    try {
      const rates = await fetchLiveRates(apifyToken);
      let hits = 0;
      offers = offers.map((o) => {
        const match = Object.keys(rates).find((k) => o.store.toLowerCase().includes(k) || k.includes(o.store.toLowerCase()));
        if (match) { hits++; return { ...o, cashback: rates[match] }; }
        return o;
      });
      if (hits > 0) source = `apify-live (${hits} rates refreshed)`;
    } catch {
      /* keep verified catalog */
    }
  }

  // 2) Claude scam filter (only when a key is configured) — else trust the allowlist
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (anthropicKey) {
    try {
      offers = await filterScams(offers, anthropicKey);
      source += ' + claude-verified';
    } catch {
      offers = offers.filter((o) => NETWORK_BY_ID[o.networkId]);
    }
  } else {
    offers = offers.filter((o) => NETWORK_BY_ID[o.networkId]); // every source must be a trusted network
  }

  cache = { at: Date.now(), offers, source };
  return NextResponse.json({ offers, source, networks: TRUSTED_NETWORKS, fetchedAt: new Date().toISOString(), cached: false });
}
