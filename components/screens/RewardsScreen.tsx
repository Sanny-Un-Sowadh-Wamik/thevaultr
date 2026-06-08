'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Coins, Check, Play, Info, Crown, Gift, RefreshCw, Landmark, ChevronRight,
  Copy, Users, Sparkles, ExternalLink, ShieldCheck, Zap,
} from 'lucide-react';
import { useVaultr, MILESTONES } from '@/lib/store';
import { COIN_RULES, BEST_RATE, USER } from '@/lib/data';
import { Progress, fmt, coinStr } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { AdSlot } from '@/components/AdSlot';
import { InlineAd } from '@/components/InlineAd';
import { PremiumLock } from '@/components/PremiumLock';
import { StreakBar } from '@/components/StreakBar';
import { t } from '@/lib/i18n';
import {
  categoryWeights, rankOffers, topCategory, CATEGORY_META, NETWORK_BY_ID,
  type CashbackOffer, type CashbackNetwork, type DealCategory,
} from '@/lib/cashback';

export function RewardsScreen({ openAd }: { openAd: () => void }) {
  const { pushToast } = useVaultr();
  const [tab, setTab] = useState<'earn' | 'deals'>('earn');
  const [refreshTick, setRefreshTick] = useState(0);

  const refresh = () => {
    setRefreshTick((n) => n + 1);
    pushToast({ kind: 'info', msg: 'Deals refreshed', sub: 'Showing the latest cashback offers' });
  };

  return (
    <div className="screen-pad">
      <div className="scr-head">
        <span className="scr-title">{t('Rewards')}</span>
        <div style={{ display: 'flex', gap: 2 }}>
          {tab === 'deals' && (
            <button className="icon-btn" aria-label="Refresh deals" onClick={refresh}>
              <RefreshCw size={18} />
            </button>
          )}
          <button className="icon-btn" aria-label="How rewards work">
            <Info size={18} />
          </button>
        </div>
      </div>

      <div className="seg" style={{ margin: '0 14px 14px' }}>
        <button className={`seg-btn ${tab === 'earn' ? 'on' : ''}`} onClick={() => setTab('earn')}>
          <Coins size={14} style={{ verticalAlign: -2, marginRight: 5 }} />{t('Earn')}
        </button>
        <button className={`seg-btn ${tab === 'deals' ? 'on' : ''}`} onClick={() => setTab('deals')}>
          <Gift size={14} style={{ verticalAlign: -2, marginRight: 5 }} />{t('Deals')}
        </button>
      </div>

      {tab === 'earn' ? <EarnTab openAd={openAd} /> : <DealsTab refreshTick={refreshTick} goEarn={() => setTab('earn')} />}
    </div>
  );
}

/* ------------------------------------------------ Earn */
function EarnTab({ openAd }: { openAd: () => void }) {
  const { coins, earnedToday, adsLeft, coinsLeftToday, canEarn, tier, history, redeem, pushToast, boost, setBoost, coinMultiplier, dailyCoinCap } = useVaultr();
  const earnedPct = Math.round((earnedToday / dailyCoinCap) * 100);
  const canWatch = canEarn && adsLeft > 0 && coinsLeftToday > 0;

  const refCode = useMemo(() => `${USER.name.toUpperCase()}-${(USER.name.length * 8123).toString(36).toUpperCase().slice(0, 4)}`, []);
  const refLink = `vaultr.app/r/${refCode}`;
  const copyRef = () => {
    navigator.clipboard?.writeText(`https://${refLink}`).then(
      () => pushToast({ kind: 'success', msg: 'Referral link copied', sub: 'You both get 200 coins' }),
      () => pushToast({ kind: 'info', msg: refLink }),
    );
  };

  return (
    <>
      {/* hero */}
      <div style={{ margin: '0 14px 12px', padding: '22px 16px', background: 'var(--lime-bg)', border: '1px solid var(--lime-bg2)', borderRadius: 'var(--r-xl)', textAlign: 'center' }}>
        <Coins size={28} style={{ color: 'var(--lime)' }} />
        <div style={{ fontSize: 42, fontWeight: 600, margin: '6px 0 2px', letterSpacing: '-0.02em' }}>{coinStr(coins)}</div>
        <div style={{ fontSize: 12, color: 'var(--t2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          {t('coins available')}
          {coinMultiplier > 1 && <span className="pill" style={{ background: 'var(--accent)', color: 'var(--ink)' }}>2× Premium</span>}
        </div>
        <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, padding: '5px 14px', background: 'var(--white-pill)', borderRadius: 20, color: 'var(--t2)' }}>
          <Check size={12} style={{ color: 'var(--lime)' }} /> {earnedToday} / {dailyCoinCap} earned today
        </div>
        <div style={{ marginTop: 12, padding: '0 8px' }}>
          <Progress pct={earnedPct} color="var(--lime)" />
          <div style={{ fontSize: 10.5, color: 'var(--t3)', marginTop: 6 }}>
            {coinsLeftToday > 0 ? `${coinsLeftToday} coins · ${adsLeft} ads left today` : 'Daily cap reached — resets at midnight'}
          </div>
        </div>
      </div>

      {/* auto-playing ad — runs in its own space, just above the streak */}
      <InlineAd />

      {/* daily streak */}
      <StreakBar />

      {canEarn ? (
        <>
          {/* boost mode */}
          <div style={{ margin: '0 14px 12px', padding: '14px 16px', background: boost ? 'var(--lime-bg)' : 'var(--s1)', border: `1px solid ${boost ? 'var(--lime-bg2)' : 'var(--bd)'}`, borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, transition: 'background 0.25s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
              <span style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--lime-bg)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                {boost ? <Zap size={18} className="spin" style={{ color: 'var(--lime)' }} /> : <Zap size={18} style={{ color: 'var(--lime)' }} />}
              </span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{boost ? 'Boosting…' : 'Boost coins'}</div>
                <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 1 }}>
                  {boost ? 'Auto-playing ads to grow your coins' : 'Run ads back-to-back to earn faster'}
                </div>
              </div>
            </div>
            <button className={`toggle ${boost ? 'on' : ''}`} onClick={() => setBoost(!boost)} aria-pressed={boost} aria-label="Boost coins" disabled={!canWatch && !boost} />
          </div>

          {/* manual rewarded ad */}
          <div style={{ margin: '0 14px 12px', padding: '14px 16px', background: 'var(--s1)', border: '1px solid var(--bd)', borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Watch a rewarded ad</div>
              <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>30 seconds · earn +{COIN_RULES.perAd * coinMultiplier} coins</div>
              <div style={{ fontSize: 10.5, color: 'var(--t3)', marginTop: 1 }}>{adsLeft} ads available today</div>
            </div>
            <button className="btn btn-lime" onClick={openAd} disabled={!canWatch || boost} style={{ padding: '11px 15px' }}>
              <Play size={14} /> Watch
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="banner" style={{ background: 'var(--s1)', border: '1px solid var(--bd)' }}>
            <Info size={17} style={{ color: 'var(--t2)', flexShrink: 0 }} />
            <div style={{ fontSize: 11.5, color: 'var(--t2)' }}>You&apos;re on Free — you see a couple of ads a day. Earn coins by switching to Rewards or Premium.</div>
          </div>
          <AdSlot compact />
        </>
      )}

      {/* revenue split 65 / 35 */}
      <div className="card card-pad">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Where ad money goes</span>
          <span style={{ fontSize: 10.5, color: 'var(--t3)' }}>transparent</span>
        </div>
        <div className="split-bar">
          <span className="split-you" style={{ width: '65%' }}>65%</span>
          <span className="split-us" style={{ width: '35%' }}>35%</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11 }}>
          <span style={{ color: 'var(--lime)', fontWeight: 500 }}>● You — as coins</span>
          <span style={{ color: 'var(--t2)' }}>● Vaultr — keeps the app running</span>
        </div>
        <div style={{ fontSize: 10.5, color: 'var(--t3)', marginTop: 8, lineHeight: 1.5 }}>
          You keep <strong style={{ color: 'var(--tx)' }}>65%</strong> of every ad&apos;s value as coins.{coinMultiplier > 1 ? ' Premium doubles your share.' : ' Go Premium to earn 2× coins.'}
        </div>
      </div>

      {/* milestones */}
      <div className="card card-pad">
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Milestones</div>
        {MILESTONES.map((m, i) => {
          const pct = Math.min(100, Math.round((coins / m.cost) * 100));
          const reached = coins >= m.cost;
          const daysLeft = Math.ceil((m.cost - coins) / dailyCoinCap);
          const Ico = m.id === 'm1' ? Crown : Gift;
          return (
            <div key={m.id} style={{ marginBottom: i === MILESTONES.length - 1 ? 0 : 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, marginBottom: 6 }}>
                <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Ico size={13} style={{ color: m.color }} /> {m.label}
                </span>
                <span style={{ color: m.color, fontWeight: 600 }}>{coinStr(Math.min(coins, m.cost))} / {m.cost.toLocaleString()}</span>
              </div>
              <Progress pct={pct} color={m.color} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 7 }}>
                <span style={{ fontSize: 10.5, color: 'var(--t3)' }}>{reached ? 'Ready to redeem' : `~${daysLeft} days at max ads to unlock`}</span>
                <button className="btn" disabled={!reached} onClick={() => redeem(m)} style={{ padding: '6px 13px', fontSize: 11.5, background: reached ? m.color : 'var(--s2)', color: reached ? 'var(--ink)' : 'var(--t3)', cursor: reached ? 'pointer' : 'not-allowed' }}>
                  Redeem
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* referral */}
      <div className="card card-pad">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--lime-bg)', display: 'grid', placeItems: 'center' }}>
            <Users size={17} style={{ color: 'var(--lime)' }} />
          </span>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>Invite friends</div>
            <div style={{ fontSize: 11, color: 'var(--t2)' }}>You both earn 200 coins per signup</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--s2)', border: '1px dashed var(--bd2)', borderRadius: 10, padding: '10px 12px' }}>
          <span style={{ flex: 1, fontSize: 12.5, color: 'var(--t2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{refLink}</span>
          <button className="btn btn-lime" onClick={copyRef} style={{ padding: '7px 11px', fontSize: 11.5 }}>
            <Copy size={13} /> Copy
          </button>
        </div>
      </div>

      {/* ledger */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '13px 15px', borderBottom: '1px solid var(--bd)', fontSize: 14, fontWeight: 600 }}>Recent coins</div>
        {history.map((h) => (
          <div className="row" key={h.id}>
            <span className="ic" style={{ background: h.delta > 0 ? 'var(--lime-bg)' : 'var(--orange-bg)', color: h.delta > 0 ? 'var(--lime)' : 'var(--orange)' }}>
              <Icon name={h.icon} size={15} />
            </span>
            <div className="row-main">
              <div className="row-t1">{h.label}</div>
              <div className="row-t2">{h.when}</div>
            </div>
            <span className="amt" style={{ color: h.delta > 0 ? 'var(--lime)' : 'var(--red)' }}>{h.delta > 0 ? '+' : ''}{coinStr(h.delta)}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------ Deals (Apify-sourced, spend-ranked) */
function DealsTab({ refreshTick, goEarn }: { refreshTick: number; goEarn: () => void }) {
  const { tier, txns } = useVaultr();
  const [data, setData] = useState<{ offers: CashbackOffer[]; source: string; networks: CashbackNetwork[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cat, setCat] = useState<string>('All');

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/cashback');
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => { if (tier === 'premium') load(); }, [load, refreshTick, tier]);

  const weights = useMemo(() => categoryWeights(txns), [txns]);
  const ranked = useMemo(() => (data ? rankOffers(data.offers, weights) : []), [data, weights]);
  const top = useMemo(() => (data ? topCategory(data.offers, weights) : null), [data, weights]);
  const cats = useMemo(() => {
    const present = [...new Set(ranked.map((o) => o.category))] as DealCategory[];
    present.sort((a, b) => (weights[b] || 0) - (weights[a] || 0));
    return ['All', ...present];
  }, [ranked, weights]);
  const shown = cat === 'All' ? ranked : ranked.filter((o) => o.category === cat);

  // Deals are a Premium feature — AI-picked cashback in your top spend categories.
  if (tier !== 'premium') return <PremiumLock variant="deals" />;

  return (
    <>
      {/* trust strip — every source is a vetted network */}
      <div className="banner banner-lime" style={{ alignItems: 'flex-start' }}>
        <ShieldCheck size={18} style={{ color: 'var(--lime)', flexShrink: 0, marginTop: 1 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--lime)' }}>Verified cashback only</div>
          <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>
            Sourced via Apify from {data?.networks?.length ?? 5} trusted AU networks — no scam sites.
          </div>
        </div>
      </div>

      {/* auto-playing ad */}
      <InlineAd />

      {/* rate finder */}
      <div className="banner" style={{ background: 'var(--s1)', border: '1px solid var(--bd)', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Landmark size={17} style={{ color: 'var(--t2)', flexShrink: 0 }} />
          <div style={{ fontSize: 11.5, color: 'var(--t2)' }}>Best savings rate: <strong style={{ color: 'var(--tx)' }}>{BEST_RATE.rate}% p.a.</strong> — {BEST_RATE.bank}</div>
        </div>
        <ChevronRight size={15} style={{ color: 'var(--t3)' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 18px 8px', fontSize: 10.5, color: 'var(--t3)' }}>
        <span>{loading ? 'Loading…' : `${shown.length} offers`}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Sparkles size={11} style={{ color: 'var(--lime)' }} />
          {top ? `${top} first — your top spend` : 'sorted for you'}
        </span>
      </div>

      {!loading && !error && (
        <div className="chip-row">
          {cats.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 0 }}>
          {[0, 1, 2, 3].map((i) => (
            <div className="row" key={i}>
              <span className="ic shimmer-sk" />
              <div className="row-main">
                <div className="sk-line" style={{ width: '52%' }} />
                <div className="sk-line" style={{ width: '34%', marginTop: 7 }} />
              </div>
              <div className="sk-line" style={{ width: 32 }} />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="card card-pad" style={{ textAlign: 'center', padding: '26px 20px' }}>
          <div style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 12 }}>Couldn&apos;t load cashback right now.</div>
          <button className="btn btn-ghost" onClick={load}>Retry</button>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          {shown.map((o) => {
            const meta = CATEGORY_META[o.category];
            const net = NETWORK_BY_ID[o.networkId];
            return (
              <a key={o.id} className="row tap" href={o.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span className="ic" style={{ background: `color-mix(in srgb, ${meta.tint} 16%, transparent)`, color: meta.tint }}>
                  <Icon name={meta.icon} size={16} />
                </span>
                <div className="row-main">
                  <div className="row-t1" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    {o.store}
                    <ShieldCheck size={12} style={{ color: 'var(--lime)' }} aria-label="Verified network" />
                  </div>
                  <div className="row-t2">{net?.name ?? o.networkId} · {o.category}</div>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--lime)' }}>{o.cashback}%</div>
                    {o.prevRate ? (
                      <div style={{ fontSize: 9.5, color: 'var(--orange)' }}>↑ from {o.prevRate}%</div>
                    ) : (
                      <div style={{ fontSize: 10, color: 'var(--t3)' }}>cashback</div>
                    )}
                  </div>
                  <ExternalLink size={13} style={{ color: 'var(--t3)' }} />
                </div>
              </a>
            );
          })}
        </div>
      )}

      <div style={{ textAlign: 'center', fontSize: 9.5, color: 'var(--t3)', padding: '10px 18px 0' }}>
        {data?.source ? `Source: ${data.source}` : 'Verified networks'} · rates may change
      </div>
    </>
  );
}
