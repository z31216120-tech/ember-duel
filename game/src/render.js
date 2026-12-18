// Rendering for Ember Duel: HUD, hands, arena and end screens.
// Reads duel state, writes DOM. No rules live here.
import { SUITS } from './cards.js';
import { canPlay } from './duel.js';

const $ = id => document.getElementById(id);

export function showScreen(name) {
  for (const id of ['title-screen', 'table-screen', 'end-screen']) {
    $(id).classList.toggle('hidden', id !== name);
  }
}

function renderFighter(prefix, fighter) {
  const pct = Math.max(0, (fighter.hp / fighter.maxHp) * 100);
  $(prefix + '-hp-fill').style.width = pct + '%';
  $(prefix + '-hp-text').textContent = `${Math.max(0, fighter.hp)} / ${fighter.maxHp} HP`;
  $(prefix + '-shield').textContent = fighter.shield > 0 ? `🛡 Shield ${fighter.shield}` : '';
}

function cardElement(state, card, index, onPlay) {
  const el = document.createElement('div');
  el.className = 'card ' + card.suit + (canPlay(state, card) ? '' : ' unplayable');
  el.style.animationDelay = (index * 70) + 'ms';
  el.innerHTML =
    `<div class="cost">${card.cost}</div>` +
    `<div class="icon">${SUITS[card.suit].icon}</div>` +
    `<div class="cname">${card.name}</div>` +
    `<div class="ctext">${card.text}</div>` +
    `<div class="key">${index + 1}</div>`;
  el.title = `${card.name} — ${card.text}`;
  el.addEventListener('click', () => onPlay(index));
  return el;
}

export function render(state, onPlay) {
  renderFighter('foe', state.foe);
  renderFighter('hero', state.hero);
  $('turn-banner').textContent =
    state.phase === 'hero' ? `Turn ${state.turn} — your move` : 'The Warden acts…';
  $('intent').textContent = state.intent ? state.intent.text : '';
  $('log').textContent = state.log;

  const foeHand = $('foe-hand');
  foeHand.innerHTML = '';
  for (let i = 0; i < state.foeHandSize; i++) {
    const back = document.createElement('div');
    back.className = 'card back';
    back.textContent = '❄';
    foeHand.appendChild(back);
  }

  const played = $('played-zone');
  played.innerHTML = state.playedThisTurn.length
    ? state.playedThisTurn.map(c =>
        `<span class="played" title="${c.name}">${SUITS[c.suit].icon}</span>`).join('')
    : '<span style="font-size:19px;color:#93a9c0;font-style:italic">Play cards from your hand</span>';

  const heroHand = $('hero-hand');
  heroHand.innerHTML = '';
  state.hand.forEach((card, i) => heroHand.appendChild(cardElement(state, card, i, onPlay)));

  $('sparks').textContent = '✦'.repeat(state.sparks) + '·'.repeat(Math.max(0, 3 - state.sparks));
  $('sparks').title = `${state.sparks} sparks to spend`;
  $('deck-info').textContent =
    `Deck ${state.deck.length} · Discard ${state.discard.length}` +
    (state.fireChain > 0 ? ` · 🔥 Kindle chain x${state.fireChain}` : '');
  $('end-turn-btn').disabled = state.phase !== 'hero';
}

export function renderEnd(state) {
  const won = state.phase === 'won';
  const title = $('end-title');
  title.textContent = won ? '🏆 Victory!' : '❄ Defeat';
  title.className = won ? 'win' : 'lose';
  $('end-text').textContent = won
    ? 'The Frost Warden melts into spring rain. The hearth is safe.'
    : 'The cold closes in… but embers can be rekindled.';
  const s = state.stats;
  $('end-stats').innerHTML =
    `Turns fought: <b>${state.turn}</b><br>` +
    `Cards played: <b>${s.played}</b> · Kindle bonuses: <b>${s.kindles}</b><br>` +
    `Damage dealt: <b>${s.damageDealt}</b> · Damage taken: <b>${s.damageTaken}</b><br>` +
    `Life remaining: <b>${Math.max(0, state.hero.hp)} / ${state.hero.maxHp}</b>`;
  showScreen('end-screen');
}

export function shakeHud(prefix) {
  const el = $(prefix + '-hud');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}
