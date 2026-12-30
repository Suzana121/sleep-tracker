import { addDays } from '../utils/dateMath';
import { sleepDuration } from '../utils/sleepMath';

// The made-up nights of the web demo, from last night backwards: [bedtime, wake-up, quality, tags, [deep, REM, light]].
// null = a night that wasn't logged. Late coffee, screens and stress go with worse mornings,
// exercise and winding down with better ones, so the Insights screen has something to show
const NIGHTS = [
  ['23:10', '07:05', 4, ['sport', 'windDown'], [85, 105, 260]],
  ['00:20', '07:00', 2, ['coffee', 'screens'], [50, 75, 250]],
  ['22:55', '06:50', 5, ['windDown'], [95, 110, 245]],
  ['23:30', '07:10', 4, ['sport'], [80, 100, 255]],
  ['23:45', '06:55', 3, ['screens'], [60, 90, 255]],
  null,
  ['23:05', '07:30', 5, ['sport', 'windDown'], [100, 115, 265]],
  ['01:10', '08:20', 2, ['alcohol', 'heavyMeal'], [45, 70, 290]],
  ['23:20', '07:00', 4, []],
  ['00:05', '06:50', 2, ['stress', 'screens']],
  ['23:00', '06:55', 4, ['sport']],
  ['23:15', '07:05', 4, ['windDown']],
  ['00:30', '07:10', 2, ['coffee', 'stress']],
  ['23:35', '08:15', 4, ['nap']],
  ['00:50', '08:40', 3, ['alcohol']],
  ['23:10', '06:55', 5, ['sport', 'windDown']],
  ['23:50', '07:00', 3, ['coffee']],
  null,
  ['23:25', '07:05', 4, []],
  ['00:15', '06:50', 1, ['stress', 'coffee']],
  ['23:00', '07:20', 5, ['windDown']],
  ['01:00', '08:30', 3, ['heavyMeal', 'screens']],
  ['23:20', '07:00', 4, ['sport']],
  ['23:40', '07:05', 3, ['nap', 'screens']],
  ['23:05', '06:50', 4, ['windDown']],
  ['00:10', '07:00', 2, ['coffee', 'screens']],
  ['23:15', '07:10', 4, ['sport']],
  ['23:30', '06:55', 3, ['heavyMeal']],
  ['00:40', '08:50', 3, ['alcohol', 'nap']],
  ['23:10', '07:15', 5, ['sport', 'windDown']],
  ['23:55', '07:00', 2, ['stress']],
  ['23:20', '07:05', 4, []],
];

// '23:10' -> 1390
function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// The rest of the time in bed is time awake
function demoStages(durationMin, [deep, rem, light]) {
  return { deep, rem, light, awake: durationMin - deep - rem - light };
}

// In the shape getNights returns, the newest first. `today` ('2026-12-29') is the date of the first one,
// so the demo always looks as if it was used until this morning
export function demoNights(today) {
  return NIGHTS.flatMap((row, daysAgo) => {
    if (!row) return [];
    const [bed, wake, quality, tags, stages] = row;
    const date = addDays(today, -daysAgo);
    const bedMin = toMinutes(bed);
    const wakeMin = toMinutes(wake);
    const durationMin = sleepDuration(bedMin, wakeMin);
    return [{
      id: date,
      date,
      bedMin,
      wakeMin,
      durationMin,
      quality,
      tags,
      stages: stages ? demoStages(durationMin, stages) : null,
    }];
  });
}
