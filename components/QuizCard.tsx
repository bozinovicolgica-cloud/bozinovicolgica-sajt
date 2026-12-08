'use client';
import { useId, useRef } from 'react';
import QuizFlow from './QuizFlow';

/**
 * Kviz o jetri kao kartica ugrađena u stranicu (landing /kviz-jetra). Uvodni korak se vidi
 * odmah, bez klika, i nema dugmeta za zatvaranje. Na stranici stoje dve kartice (heroj i
 * završna sekcija); svaka ima svoje stanje, pa rade nezavisno.
 */
export default function QuizCard({ source = 'lp-kviz-jetra' }: { source?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  return (
    <div ref={cardRef} className="oq-card oq-card--inline">
      <QuizFlow variant="inline" active titleId={titleId} cardRef={cardRef} source={source} />
    </div>
  );
}
