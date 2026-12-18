// Rendering for Ember Duel: foil cards with art windows and rarity
// gems, HUD with status badges, arena and end screens. No rules here.
import { SUITS, cardById } from './cards.js';
import { canPlay } from './duel.js';

const $ = id => document.getElementById(id);
const RARITY_GEM = { common: '◆', rare: '◆◆', epic: '◆◆◆', legendary: '★ LEGENDARY ★' };

export function showScreen(name) {
  for (const id of ['title-screen', 'table-screen', 'end-screen']) {
    $(id).classList.toggle('hidden', id !== name);
  }
}

function badges(fighter) {
  const out = [];
  if (fighter.shield > 0) out.push(`<span class="badge shield-badge">🛡 ${fighter.shield}</span>`);
  if (fighter.burn > 0) out.push(`<span class="badge burn-badge">🔥 BURN ${fighter.burn}</span>`);
  return out.join(' ');
}

function renderFighter(prefix, fighter) {
  const pct = Math.max(0, (fighter.hp / fighter.maxHp) * 100);
  $(prefix + '-hp-fill').style.width = pct + '%';
  $(prefix + '-hp-text').textContent = `♥ ${Math.max(0, fighter.hp)} / ${fighter.maxHp}`;
  $(prefix + '-shield').innerHTML = badges(fighter);
}

function statPips(card) {
  const pips = [];
  if (card.damage) pips.push(`<span class="pip dmg">⚔ ${card.damage}</span>`);
  if (card.block) pips.push(`<span class="pip blk">🛡 ${card.block}</span>`);
  if (card.heal) pips.push(`<span class="pip heal">♥ ${card.heal}</span>`);
  if (card.burn) pips.push(`<span class="pip burn">🔥 ${card.burn}</span>`);
  if (card.draw) pips.push(`<span class="pip draw">🂠 +${card.draw}</span>`);
  if (card.sparks) pips.push(`<span class="pip spark">✦ +${card.sparks}</span>`);
  return pips.join('');
}

export function cardHTML(card) {
  return `<div class="cost">${card.cost}</div>` +
    `<div class="cname">${card.name}</div>` +
    `<div class="art"><span>${card.art || SUITS[card.suit].icon}</span></div>` +
    `<div class="suit-line">${SUITS[card.suit].icon} ${SUITS[card.suit].label} · ${RARITY_GEM[card.rarity] || ''}</div>` +
    `<div class="ctext">${card.text}</div>` +
    `<div class="pips">${statPips(card)}</div>`;
}

function cardElement(state, card, index, onPlay) {
  const el = document.createElement('div');
  el.className = `card ${card.suit} rarity-${card.rarity}` + (canPlay(state, card) ? ' playable' : ' unplayable');
  el.style.animationDelay = (index * 70) + 'ms';
  el.style.setProperty('--tilt', ((index - (state.hand.length - 1) / 2) * 2.4) + 'deg');
  el.innerHTML = cardHTML(card) + `<div class="key">${index + 1}</div>`;
  el.title = `${card.name} — ${card.text}`;
  el.addEventListener('click', () => onPlay(index));
  return el;
}

// Title-screen showcase: the four legendary/epic faces of the deck.
export function renderShowcase() {
  const ids = ['inferno', 'phoenix', 'nova', 'meteor', 'shatter'];
  $('showcase').innerHTML = ids.map((id, i) => {
    const c = cardById(id);
    return `<div class="card showcase-card ${c.suit} rarity-${c.rarity}" style="--tilt:${(i - 2) * 4}deg">${cardHTML(c)}</div>`;
  }).join('');
}

export function render(state, onPlay) {
  renderFighter('foe', state.foe);
  renderFighter('hero', state.hero);
  $('turn-banner').innerHTML =
    state.phase === 'hero' ? `⚔ TURN ${state.turn}<br><small>your move</small>` : '❄ WARDEN ACTS…';
  $('intent').innerHTML = state.intent
    ? `<span class="intent-badge">⚠ NEXT: ${state.intent.text.replace(/^❄ /, '')}</span>` : '';
  $('log').textContent = state.log;

  const foeHand = $('foe-hand');
  foeHand.innerHTML = '<span class="foe-hand-label">WARDEN\'S HAND</span>';
  for (let i = 0; i < state.foeHandSize; i++) {
    const back = document.createElement('div');
    back.className = 'card back';
    back.innerHTML = '<span>❄</span>';
    foeHand.appendChild(back);
  }

  const played = $('played-zone');
  played.innerHTML = state.playedThisTurn.length
    ? state.playedThisTurn.map(c =>
        `<div class="played-mini card ${c.suit} rarity-${c.rarity}">${cardHTML(c)}</div>`).join('')
    : '<span class="played-empty">— play cards from your hand —</span>';

  const heroHand = $('hero-hand');
  heroHand.innerHTML = '';
  state.hand.forEach((card, i) => heroHand.appendChild(cardElement(state, card, i, onPlay)));

  $('sparks').innerHTML =
    '<span class="sparks-label">SPARKS</span> ' +
    '<span class="spark-on">✦</span>'.repeat(state.sparks) +
    '<span class="spark-off">✦</span>'.repeat(Math.max(0, 3 - state.sparks)) +
    ` <b>${state.sparks}</b>`;
  $('deck-info').innerHTML =
    `🂠 Deck <b>${state.deck.length}</b> · Discard <b>${state.discard.length}</b>` +
    (state.fireChain > 0 ? ` · <span class="kindle">🔥 KINDLE x${state.fireChain} (+2 next fire)</span>` : '');
  $('end-turn-btn').disabled = state.phase !== 'hero';
}

export function renderEnd(state) {
  const won = state.phase === 'won';
  $('end-icon').textContent = won ? '🏆🔥' : '❄💀';
  const title = $('end-title');
  title.textContent = won ? 'VICTORY!' : 'DEFEAT';
  title.className = won ? 'win' : 'lose';
  $('end-text').textContent = won
    ? 'The Frost Warden melts into spring rain. The hearth is safe. 🏠🔥'
    : 'The cold closes in… but embers can be rekindled. 🔥';
  const s = state.stats;
  $('end-stats').innerHTML =
    `<div><b>${state.turn}</b><span>turns fought</span></div>` +
    `<div><b>${s.played}</b><span>cards played</span></div>` +
    `<div><b>${s.damageDealt}</b><span>damage dealt</span></div>` +
    `<div><b>${s.kindles}</b><span>Kindle bonuses</span></div>` +
    `<div><b>${Math.max(0, state.hero.hp)}/${state.hero.maxHp}</b><span>life left</span></div>`;
  showScreen('end-screen');
}

export function shakeHud(prefix) {
  const el = $(prefix + '-hud');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}
