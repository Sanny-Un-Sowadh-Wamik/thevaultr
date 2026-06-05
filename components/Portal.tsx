'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders children into #modal-root (a child of .phone-screen), so overlays
 * sit above the scrollable screen and always fill the phone — not the
 * scroll container they were declared in.
 */
export function Portal({ children }: { children: React.ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setEl(document.getElementById('modal-root'));
  }, []);
  if (!el) return null;
  return createPortal(children, el);
}
