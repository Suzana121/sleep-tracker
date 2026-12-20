// מקור אחד לרשימת התגיות. גם TagChips וגם SleepCard משתמשים בה
export const TAGS = [
  { id: 'coffee', label: 'קפה אחרי 16:00' },
  { id: 'screens', label: 'מסכים לפני השינה' },
  { id: 'sport', label: 'ספורט' },
  { id: 'alcohol', label: 'אלכוהול' },
  { id: 'heavyMeal', label: 'ארוחה כבדה' },
];

// 'sport' -> 'ספורט'
export function tagLabel(id) {
  const tag = TAGS.find((t) => t.id === id);
  return tag ? tag.label : id;
}