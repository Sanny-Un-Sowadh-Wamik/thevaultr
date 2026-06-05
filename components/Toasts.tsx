'use client';

import { Coins, Check, Info, AlertCircle } from 'lucide-react';
import { useVaultr } from '@/lib/store';
import type { ToastKind } from '@/lib/store';

const STYLE: Record<ToastKind, { bg: string; color: string; Icon: typeof Coins }> = {
  coin: { bg: 'var(--lime-bg)', color: 'var(--lime)', Icon: Coins },
  success: { bg: 'var(--lime-bg)', color: 'var(--lime)', Icon: Check },
  info: { bg: 'var(--s2)', color: 'var(--t2)', Icon: Info },
  error: { bg: 'var(--red-bg)', color: 'var(--red)', Icon: AlertCircle },
};

export function Toasts() {
  const { toasts } = useVaultr();
  return (
    <div className="toast-wrap">
      {toasts.map((t) => {
        const s = STYLE[t.kind];
        const Ico = s.Icon;
        return (
          <div className="toast" key={t.id}>
            <span className="t-ico" style={{ background: s.bg, color: s.color }}>
              <Ico size={15} strokeWidth={2.6} />
            </span>
            <div>
              <div>{t.msg}</div>
              {t.sub && <div style={{ fontSize: 10.5, color: 'var(--t2)', fontWeight: 400, marginTop: 1 }}>{t.sub}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
