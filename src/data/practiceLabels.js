export const PRACTICE_RATINGS = [
  { id: 'easy', label: 'הלך בקלות', emoji: '😄' },
  { id: 'mediated', label: 'עם תיווך', emoji: '🙂' },
  { id: 'hard', label: 'עדיין מאתגר', emoji: '💪' },
];
export const ratingLabel = (id) => PRACTICE_RATINGS.find((r) => r.id === id)?.label || id;
