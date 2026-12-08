'use client';
import { useId, useRef } from 'react';
import ModalShell from './ModalShell';
import QuizFlow from './QuizFlow';

/**
 * Kviz o jetri kao pop-up na programskoj stranici. Sam kviz (koraci, bodovanje, forma,
 * `/api/quiz-lead`, ekran sa rezultatom) je u components/QuizFlow.tsx, pa je isti i u
 * kartici ugrađenoj u stranicu /kviz-jetra (components/QuizCard.tsx).
 */
export default function Quiz({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  return (
    <ModalShell open={open} onClose={onClose} labelledBy={titleId} cardRef={cardRef}>
      <QuizFlow variant="modal" active={open} titleId={titleId} cardRef={cardRef} onClose={onClose} />
    </ModalShell>
  );
}
