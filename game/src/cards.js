// Card definitions for Ember Duel. Four suits, told apart by
// colour and icon: fire strikes, frost guards, leaf mends,
// star surges. Every card is an original design for this game.
export const SUITS = {
  fire: { icon: '🔥', label: 'Fire' },
  frost: { icon: '❄', label: 'Frost' },
  leaf: { icon: '💚', label: 'Leaf' },
  star: { icon: '✦', label: 'Star' },
};

export const CARD_TYPES = [
  { id: 'ember-jab', name: 'Ember Jab', suit: 'fire', cost: 1, damage: 5,
    text: 'Deal 5 damage.' },
  { id: 'flame-lance', name: 'Flame Lance', suit: 'fire', cost: 2, damage: 9,
    text: 'Deal 9 damage.' },
  { id: 'inferno', name: 'Inferno', suit: 'fire', cost: 3, damage: 15,
    text: 'Deal 15 damage. The big one.' },
  { id: 'spark-rain', name: 'Spark Rain', suit: 'fire', cost: 1, damage: 3, draw: 1,
    text: 'Deal 3 damage. Draw 1 card.' },
  { id: 'frost-wall', name: 'Frost Wall', suit: 'frost', cost: 1, block: 7,
    text: 'Gain 7 shield.' },
  { id: 'glacier', name: 'Glacier Guard', suit: 'frost', cost: 2, block: 13,
    text: 'Gain 13 shield.' },
  { id: 'rime-skin', name: 'Rime Skin', suit: 'frost', cost: 1, block: 4, draw: 1,
    text: 'Gain 4 shield. Draw 1 card.' },
  { id: 'warm-hearth', name: 'Warm Hearth', suit: 'leaf', cost: 2, heal: 9,
    text: 'Restore 9 life.' },
  { id: 'ember-tea', name: 'Ember Tea', suit: 'leaf', cost: 1, heal: 4, draw: 1,
    text: 'Restore 4 life. Draw 1 card.' },
  { id: 'star-surge', name: 'Star Surge', suit: 'star', cost: 0, draw: 2, sparks: 1,
    text: 'Draw 2 cards. Gain 1 spark.' },
  { id: 'second-wind', name: 'Second Wind', suit: 'star', cost: 1, sparks: 2,
    text: 'Gain 2 sparks.' },
];

// The hero deck: two copies of the staples, one of the finishers.
export function buildHeroDeck() {
  const recipe = [
    ['ember-jab', 3], ['flame-lance', 2], ['inferno', 1], ['spark-rain', 2],
    ['frost-wall', 3], ['glacier', 1], ['rime-skin', 2],
    ['warm-hearth', 1], ['ember-tea', 2], ['star-surge', 2], ['second-wind', 1],
  ];
  const deck = [];
  for (const [id, copies] of recipe) {
    const type = CARD_TYPES.find(c => c.id === id);
    for (let i = 0; i < copies; i++) deck.push({ ...type });
  }
  return deck;
}
