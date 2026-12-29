const MIN_WORDS = 4;
const MAX_PAIR = 20; // two long words that can't be separated might not fit in a narrow place

// Keeps the last two words of every line together, so a text that wraps never leaves one word alone
// on its last line. It uses a "no-break space", which looks exactly like a regular one.
export function noOrphan(text) {
  return text
    .split('\n')
    .map((line) => {
      const words = line.split(' ');
      const pair = words.slice(-2).join('\u00a0');
      if (words.length < MIN_WORDS || pair.length > MAX_PAIR) return line;
      return [...words.slice(0, -2), pair].join(' ');
    })
    .join('\n');
}
