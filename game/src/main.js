// Ember Duel entry point: wires screens, input and the duel loop.
// A tiny WebAudio synth gives cards weight without audio files.
import { newDuel, playCard, endTurn } from './duel.js';
import { showScreen, render, renderEnd, shakeHud, renderShowcase } from './render.js';
import { cardById } from './cards.js';

renderShowcase();

let state = null;
let audio = null;

function blip(freq, dur = 0.12, type = 'triangle') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.16, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch (e) { /* sound is decoration; never break the game */ }
}

const SUIT_NOTES = { fire: 392, frost: 523, leaf: 440, star: 659 };

function refresh() {
  render(state, onPlayCard);
  if (state.phase === 'won' || state.phase === 'lost') {
    blip(state.phase === 'won' ? 784 : 196, 0.5, 'sine');
    setTimeout(() => renderEnd(state), 900);
  }
}

function onPlayCard(index) {
  const card = playCard(state, index);
  if (!card) { blip(160, 0.08, 'square'); return; }
  blip(SUIT_NOTES[card.suit]);
  if (card.damage) shakeHud('foe');
  refresh();
}

function onEndTurn() {
  if (!state || state.phase !== 'hero') return;
  const hpBefore = state.hero.hp;
  endTurn(state);
  blip(262, 0.18);
  if (state.hero.hp < hpBefore) shakeHud('hero');
  refresh();
}

function startDuel() {
  state = newDuel();
  showScreen('table-screen');
  blip(523, 0.2);
  refresh();
}

document.getElementById('start-btn').addEventListener('click', startDuel);
document.getElementById('again-btn').addEventListener('click', startDuel);
document.getElementById('end-turn-btn').addEventListener('click', onEndTurn);
document.addEventListener('keydown', event => {
  if (!state || document.getElementById('table-screen').classList.contains('hidden')) return;
  if (event.code === 'Space' || event.code === 'Enter') {
    event.preventDefault();
    onEndTurn();
  } else if (event.key >= '1' && event.key <= '9') {
    onPlayCard(Number(event.key) - 1);
  }
});

// Screenshot hooks: ?shot=title|table|win|lose poses the game so
// the maker can capture real renders of each screen.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'table' || shot === 'win' || shot === 'lose') {
  state = newDuel();
  if (shot === 'table') {
    // Pose a rich mid-duel moment: burn ticking, shield up, Kindle live.
    state.turn = 4;
    state.foe.hp = 31; state.foe.burn = 3; state.foe.shield = 9;
    state.hero.hp = 34; state.hero.shield = 7;
    state.hand = ['inferno', 'frost-wall', 'phoenix', 'star-surge', 'meteor'].map(cardById);
    state.playedThisTurn = ['cinder-brand', 'ember-jab'].map(cardById);
    state.fireChain = 2; state.sparks = 3; state.foeHandSize = 4;
    state.intent = { kind: 'attack', amount: 11, text: '❄ The Warden will strike for 11. Guard up!' };
    state.log = 'Cinder Brand burns for 2. 🔥 Burn 3 — she smoulders each turn.';
    showScreen('table-screen');
    render(state, onPlayCard);
  } else {
    state.phase = shot === 'win' ? 'won' : 'lost';
    if (shot === 'win') { state.foe.hp = 0; state.hero.hp = 27; }
    if (shot === 'lose') { state.hero.hp = 0; state.foe.hp = 18; }
    state.turn = 7;
    state.stats = { played: 19, damageDealt: 46, damageTaken: 31, kindles: 4 };
    renderEnd(state);
  }
}
