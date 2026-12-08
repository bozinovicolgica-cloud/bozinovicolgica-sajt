'use client';
import { useRef, type ReactNode } from 'react';
import { rv, useSeen } from '@/lib/reveal';

/**
 * Blago pojavljivanje bloka kad uđe u ekran, isto kao na programskoj stranici
 * (lib/reveal.ts). Bez JavaScript-a sadržaj je odmah vidljiv (vidi <noscript> u layoutu),
 * a `prefers-reduced-motion: reduce` gasi animaciju.
 */
export default function Reveal({
  delay = 0,
  dist = 16,
  className,
  role,
  label,
  children,
}: {
  delay?: number;
  dist?: number;
  className?: string;
  /** Kad ceo blok treba da bude jedna stavka za čitač ekrana (npr. grupa slika). */
  role?: string;
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref);
  return (
    <div ref={ref} data-rv className={className} role={role} aria-label={label} style={rv(seen, delay, dist)}>
      {children}
    </div>
  );
}
