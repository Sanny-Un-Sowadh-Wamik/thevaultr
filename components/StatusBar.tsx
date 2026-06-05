'use client';

import { useEffect, useState } from 'react';
import { Signal, Wifi, BatteryMedium } from 'lucide-react';

export function StatusBar() {
  const [time, setTime] = useState('9:41');

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      let h = d.getHours();
      const m = d.getMinutes().toString().padStart(2, '0');
      const ampm = h >= 12 ? '' : '';
      h = h % 12 || 12;
      setTime(`${h}:${m}${ampm}`);
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="statusbar">
      <span>{time}</span>
      <div className="sb-right">
        <Signal size={15} strokeWidth={2.4} />
        <Wifi size={15} strokeWidth={2.4} />
        <BatteryMedium size={18} strokeWidth={2.2} />
      </div>
    </div>
  );
}
