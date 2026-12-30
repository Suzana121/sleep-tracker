import { demoNights } from '../data/demoNights';
import { todayString } from '../utils/dates';

// The web demo's version of sleepService.js, with the same functions (except deleteAllNights: there is no account).
// The nights are kept in memory, so refreshing the page starts over
let nights = demoNights(todayString());

export async function saveNight(_uid, night) {
  const others = nights.filter((n) => n.date !== night.date);
  nights = [...others, { ...night, id: night.date }].sort((a, b) => b.date.localeCompare(a.date));
  return night.date;
}

export async function getNights() {
  return nights;
}

export async function updateNight(_uid, nightId, changes) {
  nights = nights.map((n) => (n.id === nightId ? { ...n, ...changes } : n));
}

export async function deleteNight(_uid, nightId) {
  nights = nights.filter((n) => n.id !== nightId);
}
