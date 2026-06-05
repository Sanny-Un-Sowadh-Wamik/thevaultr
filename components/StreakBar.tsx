'use client';

import { Flame, Check } from 'lucide-react';
import { useVaultr, dayStr, STREAK_BONUS } from '@/lib/store';

const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function StreakBar() {
  const { streak, lastWatchDate, canEarn } = useVaultr();
  if (!canEarn) return null;

  const today = dayStr();
  const watchedToday = lastWatchDate === today;
  const filled = Math.min(streak, 7);
  const lastIdx = watchedToday ? 6 : 5;

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      letter: LETTERS[d.getDay()],
      inStreak: i <= lastIdx && i > lastIdx - filled,
      isToday: i === 6,
      pending: i === 6 && !watchedToday,
    };
  });

  return (
    <div className="card card-pad streak">
      <div className="streak-head">
        <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 600 }}>
          <Flame size={17} style={{ color: 'var(--orange)' }} /> {streak}-day streak
        </span>
        <span className="pill" style={watchedToday ? { background: 'var(--lime-bg)', color: 'var(--lime)' } : { background: 'var(--s2)', color: 'var(--t2)' }}>
          {watchedToday ? `+${STREAK_BONUS} earned today` : `Watch for +${STREAK_BONUS}`}
        </span>
      </div>

      <div className="streak-days">
        {days.map((d, i) => (
          <div className="streak-day" key={i}>
            <span className={`streak-dot ${d.inStreak ? 'on' : ''} ${d.pending ? 'today' : ''}`}>
              {d.inStreak && d.isToday ? <Check size={14} strokeWidth={3} /> : d.inStreak ? <Flame size={13} /> : ''}
            </span>
            <span className="streak-lab" style={d.isToday ? { color: 'var(--lime)', fontWeight: 600 } : undefined}>{d.letter}</span>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 10.5, color: 'var(--t3)', lineHeight: 1.5 }}>
        {watchedToday
          ? 'Nice — come back tomorrow to keep the streak alive.'
          : `Watch any ad today to extend your streak and earn +${STREAK_BONUS} bonus coins.`}
      </div>
    </div>
  );
}
