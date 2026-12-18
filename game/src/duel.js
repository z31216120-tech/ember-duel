// Core duel state and rules for Ember Duel.
// Pure logic only: rendering lives in render.js, input in main.js.
import { buildHeroDeck } from './cards.js';

export const HERO_MAX_HP = 42;
export const FOE_MAX_HP = 46;
export const SPARKS_PER_TURN = 3;
export const HAND_SIZE = 5;

export function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function newDuel() {
  const state = {
    hero: { hp: HERO_MAX_HP, maxHp: HERO_MAX_HP, shield: 0 },
    foe: { hp: FOE_MAX_HP, maxHp: FOE_MAX_HP, shield: 0, burn: 0 },
    deck: shuffle(buildHeroDeck()),
    hand: [], discard: [], sparks: SPARKS_PER_TURN,
    turn: 1, phase: 'hero', fireChain: 0,
    intent: null, foeHandSize: 4,
    stats: { played: 0, damageDealt: 0, damageTaken: 0, kindles: 0 },
    log: 'The Frost Warden raises her staff. Your move, Knight.',
    playedThisTurn: [],
  };
  drawCards(state, HAND_SIZE);
  planIntent(state);
  return state;
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      state.deck = shuffle(state.discard);
      state.discard = [];
    }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}

// The Warden telegraphs her next move so the player can counter it.
export function planIntent(state) {
  const roll = Math.random();
  const enraged = state.foe.hp <= state.foe.maxHp / 2;
  if (roll < 0.55) {
    state.intent = { kind: 'attack', amount: enraged ? 11 : 8,
      text: `❄ The Warden will strike for ${enraged ? 11 : 8}. Guard up!` };
  } else if (roll < 0.8) {
    state.intent = { kind: 'guard', amount: 9,
      text: '❄ The Warden will raise a frost shield of 9.' };
  } else {
    state.intent = { kind: 'drain', amount: enraged ? 7 : 5,
      text: `❄ The Warden will drain ${enraged ? 7 : 5} life and heal herself.` };
  }
}

function dealDamage(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  target.hp -= amount - blocked;
  return amount - blocked;
}

export function canPlay(state, card) {
  return state.phase === 'hero' && card.cost <= state.sparks;
}

// Play hand[index]; returns a short narration of what happened.
export function playCard(state, index) {
  const card = state.hand[index];
  if (!card || !canPlay(state, card)) return null;
  state.hand.splice(index, 1);
  state.discard.push(card);
  state.sparks -= card.cost;
  state.stats.played++;
  state.playedThisTurn.push(card);
  const notes = [];
  if (card.damage) {
    let damage = card.damage;
    if (card.suit === 'fire' && state.fireChain > 0) {
      damage += 2;
      state.stats.kindles++;
      notes.push('Kindle +2!');
    }
    const dealt = card.pierce ? (state.foe.hp -= damage, damage) : dealDamage(state.foe, damage);
    state.stats.damageDealt += dealt;
    notes.push(`${card.name} burns for ${dealt}${card.pierce ? ' through her shield' : ''}.`);
  }
  if (card.burn) { state.foe.burn += card.burn; notes.push(`🔥 Burn ${state.foe.burn} — she smoulders each turn.`); }
  if (card.block) { state.hero.shield += card.block; notes.push(`Shield +${card.block}.`); }
  if (card.heal) {
    const healed = Math.min(card.heal, state.hero.maxHp - state.hero.hp);
    state.hero.hp += healed;
    notes.push(`Restored ${healed} life.`);
  }
  if (card.sparks) { state.sparks += card.sparks; notes.push(`+${card.sparks} sparks.`); }
  if (card.draw) { drawCards(state, card.draw); notes.push(`Drew ${card.draw}.`); }
  state.fireChain = card.suit === 'fire' ? state.fireChain + 1 : 0;
  state.log = notes.join(' ');
  if (state.foe.hp <= 0) state.phase = 'won';
  return card;
}

// End the hero turn; the Warden acts on her telegraphed intent.
export function endTurn(state) {
  if (state.phase !== 'hero') return;
  if (state.foe.burn > 0) {
    state.foe.hp -= state.foe.burn;
    state.stats.damageDealt += state.foe.burn;
    state.log = `🔥 Burn ticks for ${state.foe.burn}!`;
    state.foe.burn = Math.max(0, state.foe.burn - 1);
    if (state.foe.hp <= 0) { state.phase = 'won'; return; }
  }
  state.phase = 'foe';
  const intent = state.intent;
  if (intent.kind === 'attack') {
    const dealt = dealDamage(state.hero, intent.amount);
    state.stats.damageTaken += dealt;
    state.log = `❄ Frost strike! You take ${dealt} damage.`;
  } else if (intent.kind === 'guard') {
    state.foe.shield += intent.amount;
    state.log = `❄ The Warden shields herself for ${intent.amount}.`;
  } else {
    const dealt = dealDamage(state.hero, intent.amount);
    state.stats.damageTaken += dealt;
    state.foe.hp = Math.min(state.foe.maxHp, state.foe.hp + dealt);
    state.log = `❄ Life drain! You lose ${dealt}, she heals ${dealt}.`;
  }
  if (state.hero.hp <= 0) { state.phase = 'lost'; return; }
  state.turn++;
  state.sparks = SPARKS_PER_TURN;
  state.fireChain = 0;
  state.playedThisTurn = [];
  state.discard.push(...state.hand);
  state.hand = [];
  drawCards(state, HAND_SIZE);
  state.foeHandSize = 3 + Math.floor(Math.random() * 3);
  planIntent(state);
  state.phase = 'hero';
}
