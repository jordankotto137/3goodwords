// Simple word lists for generating human-friendly 3-word codes
const adjectives = [
  'happy', 'bright', 'swift', 'calm', 'bold', 'wise', 'kind', 'cool', 'warm', 'fresh',
  'quick', 'smart', 'brave', 'clear', 'clean', 'deep', 'fair', 'fast', 'fine', 'free',
  'good', 'great', 'high', 'huge', 'keen', 'large', 'light', 'long', 'loud', 'nice',
  'open', 'pure', 'rich', 'safe', 'sharp', 'short', 'slow', 'small', 'soft', 'solid',
  'strong', 'sweet', 'tall', 'thick', 'thin', 'tight', 'tiny', 'tough', 'true', 'wide'
];

const nouns = [
  'apple', 'beach', 'cloud', 'dream', 'eagle', 'flame', 'grape', 'heart', 'island', 'jewel',
  'kite', 'lemon', 'moon', 'ocean', 'piano', 'queen', 'river', 'star', 'tiger', 'umbrella',
  'valley', 'whale', 'zebra', 'bridge', 'castle', 'flower', 'garden', 'house', 'jungle', 'lake',
  'mountain', 'palace', 'rainbow', 'sunset', 'tower', 'village', 'window', 'anchor', 'button', 'candle',
  'diamond', 'engine', 'forest', 'guitar', 'hammer', 'iceberg', 'jacket', 'kitchen', 'ladder', 'mirror'
];

const verbs = [
  'dance', 'fly', 'jump', 'run', 'sing', 'swim', 'walk', 'climb', 'drive', 'laugh',
  'play', 'read', 'sleep', 'smile', 'speak', 'think', 'write', 'build', 'catch', 'draw',
  'eat', 'find', 'give', 'help', 'keep', 'learn', 'make', 'open', 'push', 'reach',
  'save', 'take', 'turn', 'use', 'wait', 'watch', 'work', 'bake', 'call', 'cook',
  'count', 'cut', 'dig', 'fall', 'grow', 'hide', 'hold', 'hunt', 'join', 'kick'
];

function generateThreeWords() {
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const verb = verbs[Math.floor(Math.random() * verbs.length)];
  
  return `${adjective}-${noun}-${verb}`;
}

function validateThreeWords(code) {
  const parts = code.split('-');
  if (parts.length !== 3) return false;
  
  const [adjective, noun, verb] = parts;
  return adjectives.includes(adjective) && 
         nouns.includes(noun) && 
         verbs.includes(verb);
}

module.exports = {
  generateThreeWords,
  validateThreeWords
};

