"use client";

/** Card with a soft light that follows the pointer (pattern from React Bits' Spotlight Card). */
export default function Spotlight({ className = '', children }: { className?: string; children: React.ReactNode }) {
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
  };
  return (
    <article onPointerMove={move} className={`spotlight ${className}`}>
      {children}
    </article>
  );
}
