'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles, Send, ShieldCheck } from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { answer, SUGGESTIONS } from '@/lib/coach';
import { PremiumLock } from '@/components/PremiumLock';

interface Msg { id: number; role: 'user' | 'bot'; text: string; }
let mid = 0;

export function CoachScreen() {
  const { txns, bills, budgets, coins, tier } = useVaultr();
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: mid++, role: 'bot', text: "Hello — I'm your Vaultr financial advisor. I give grounded, professional guidance using your real numbers: budgeting, savings rate, emergency fund, debt and investing. What would you like to review?" },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, typing]);

  const send = (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || typing) return;
    setMsgs((m) => [...m, { id: mid++, role: 'user', text: q }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const reply = answer(q, { txns, bills, budgets, coins, tier });
      setMsgs((m) => [...m, { id: mid++, role: 'bot', text: reply }]);
      setTyping(false);
    }, 600);
  };

  if (tier !== 'premium') return <PremiumLock variant="coach" />;

  return (
    <div className="coach">
      <div className="coach-head">
        <span className="coach-av"><Sparkles size={17} /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14.5, fontWeight: 600 }}>Vaultr Advisor</div>
          <div style={{ fontSize: 11, color: 'var(--lime)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--lime)' }} /> Online · professional guidance
          </div>
        </div>
        <ShieldCheck size={18} style={{ color: 'var(--t3)' }} />
      </div>

      <div className="chat-scroll" ref={scroll}>
        {msgs.map((m) => (
          <div key={m.id} className={`bubble-row ${m.role}`}>
            {m.role === 'bot' && <span className="bot-av"><Sparkles size={13} /></span>}
            <div className={`bubble ${m.role}`}>{m.text}</div>
          </div>
        ))}
        {typing && (
          <div className="bubble-row bot">
            <span className="bot-av"><Sparkles size={13} /></span>
            <div className="bubble bot typing"><i /><i /><i /></div>
          </div>
        )}
      </div>

      <div className="chat-suggests">
        {SUGGESTIONS.map((s) => (
          <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
        ))}
      </div>

      <div className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask about your spending…"
          aria-label="Message the coach"
        />
        <button className="chat-send" onClick={() => send()} disabled={!input.trim()} aria-label="Send">
          <Send size={17} />
        </button>
      </div>
    </div>
  );
}
