// Card definitions for Ember Duel — 18 original cards across four
// suits: fire strikes and burns, frost guards, leaf mends, star
// surges. Rarity drives the foil frame: common, rare, epic, legendary.
export const SUITS = {
  fire: { icon: '🔥', label: 'Fire' },
  frost: { icon: '❄', label: 'Frost' },
  leaf: { icon: '💚', label: 'Leaf' },
  star: { icon: '✦', label: 'Star' },
};

export const CARD_TYPES = [
  { id: 'ember-jab', name: 'Ember Jab', suit: 'fire', cost: 1, damage: 5, rarity: 'common', art: '👊🔥',
    text: 'Deal 5 damage.' },
  { id: 'flame-lance', name: 'Flame Lance', suit: 'fire', cost: 2, damage: 9, rarity: 'common', art: '🗡🔥',
    text: 'Deal 9 damage.' },
  { id: 'inferno', name: 'INFERNO', suit: 'fire', cost: 3, damage: 15, burn: 3, rarity: 'legendary', art: '🌋💥',
    text: 'Deal 15 damage. Burn 3.' },
  { id: 'spark-rain', name: 'Spark Rain', suit: 'fire', cost: 1, damage: 3, draw: 1, rarity: 'common', art: '✨🌧',
    text: 'Deal 3 damage. Draw 1.' },
  { id: 'cinder-brand', name: 'Cinder Brand', suit: 'fire', cost: 1, damage: 2, burn: 4, rarity: 'rare', art: '♨️🔥',
    text: 'Deal 2. Burn 4 (ticks each turn).' },
  { id: 'pyre-knight', name: 'Pyre Knight', suit: 'fire', cost: 2, damage: 7, heal: 3, rarity: 'epic', art: '⚔️🛡',
    text: 'Deal 7 damage. Restore 3 life.' },
  { id: 'meteor', name: 'Meteor Fall', suit: 'fire', cost: 3, damage: 12, pierce: true, rarity: 'epic', art: '☄️💥',
    text: 'Deal 12 damage. Pierces shield.' },
  { id: 'frost-wall', name: 'Frost Wall', suit: 'frost', cost: 1, block: 7, rarity: 'common', art: '🧱❄',
    text: 'Gain 7 shield.' },
  { id: 'glacier', name: 'Glacier Guard', suit: 'frost', cost: 2, block: 13, rarity: 'rare', art: '🏔❄',
    text: 'Gain 13 shield.' },
  { id: 'rime-skin', name: 'Rime Skin', suit: 'frost', cost: 1, block: 4, draw: 1, rarity: 'common', art: '🛡❄',
    text: 'Gain 4 shield. Draw 1.' },
  { id: 'shatter', name: 'Shatterpoint', suit: 'frost', cost: 2, damage: 6, block: 6, rarity: 'epic', art: '💎⚡',
    text: 'Deal 6 damage. Gain 6 shield.' },
  { id: 'warm-hearth', name: 'Warm Hearth', suit: 'leaf', cost: 2, heal: 9, rarity: 'rare', art: '🏠🔥',
    text: 'Restore 9 life.' },
  { id: 'ember-tea', name: 'Ember Tea', suit: 'leaf', cost: 1, heal: 4, draw: 1, rarity: 'common', art: '🍵🌿',
    text: 'Restore 4 life. Draw 1.' },
  { id: 'phoenix', name: 'Phoenix Bloom', suit: 'leaf', cost: 3, heal: 14, draw: 1, rarity: 'legendary', art: '🦅🌸',
    text: 'Restore 14 life. Draw 1.' },
  { id: 'star-surge', name: 'Star Surge', suit: 'star', cost: 0, draw: 2, sparks: 1, rarity: 'rare', art: '🌟🌀',
    text: 'Draw 2 cards. Gain 1 spark.' },
  { id: 'second-wind', name: 'Second Wind', suit: 'star', cost: 1, sparks: 2, rarity: 'common', art: '💨✦',
    text: 'Gain 2 sparks.' },
  { id: 'fate-twist', name: 'Fate Twist', suit: 'star', cost: 1, damage: 4, draw: 2, rarity: 'epic', art: '🔮✦',
    text: 'Deal 4 damage. Draw 2.' },
  { id: 'nova', name: 'SUPERNOVA', suit: 'star', cost: 3, damage: 10, sparks: 2, rarity: 'legendary', art: '🌌💫',
    text: 'Deal 10 damage. Gain 2 sparks.' },
];

// The hero deck: staples in pairs, finishers as singletons — 27 cards.
export function buildHeroDeck() {
  const recipe = [
    ['ember-jab', 3], ['flame-lance', 2], ['inferno', 1], ['spark-rain', 2],
    ['cinder-brand', 2], ['pyre-knight', 1], ['meteor', 1],
    ['frost-wall', 2], ['glacier', 1], ['rime-skin', 2], ['shatter', 1],
    ['warm-hearth', 1], ['ember-tea', 2], ['phoenix', 1],
    ['star-surge', 2], ['second-wind', 1], ['fate-twist', 1], ['nova', 1],
  ];
  const deck = [];
  for (const [id, copies] of recipe) {
    const type = CARD_TYPES.find(c => c.id === id);
    for (let i = 0; i < copies; i++) deck.push({ ...type });
  }
  return deck;
}

export function cardById(id) {
  return { ...CARD_TYPES.find(c => c.id === id) };
}
