"use client";

import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (reduced) return setShown(value);
    const run = animate(0, value, { duration: 1.1, ease: 'easeOut', onUpdate: setShown });
    return () => run.stop();
  }, [value, reduced]);

  return <>{shown.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</>;
}
