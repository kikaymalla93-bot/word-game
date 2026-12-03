// RANTAI KATA — mengikat semuanya: layar, timer, ketikan pemain, suara,
// dan adegan screenshot. Aturan main ada di chain.js, tampilan di render.js.
import { ROUND_SECONDS, cleanWord, hintWords, scoreWord, validateWord } from './chain.js';
import { renderBest, renderEnd, renderPlay, showScreen } from './render.js';
import { stageShot } from './shots.js';
import { soundBad, soundEnd, soundGood, soundTick } from './sound.js';

const BONUS_LETTERS = ['a', 'i', 'u', 's', 'n', 'r'];
const TICK_AT = 5;

function pickBonusLetter() {
  return BONUS_LETTERS[Math.floor(Math.random() * BONUS_LETTERS.length)];
}

function freshState() {
  return {
    screen: 'title',
    chain: [],
    score: 0,
    timeLeft: ROUND_SECONDS,
    bonusLetter: pickBonusLetter(),
    feedback: { text: 'Ketik kata pertamamu lalu tekan Enter!', ok: null },
    bestWord: null,
    bestPoints: 0,
    best: 0,
  };
}

const state = freshState();
let timerId = null;
let best = 0;

try {
  best = Number(window.localStorage.getItem('rantai-kata-best') ?? 0) || 0;
} catch {
  best = 0;
}
state.best = best;

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(() => {
    state.timeLeft -= 1;
    if (state.timeLeft <= TICK_AT && state.timeLeft > 0) soundTick();
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endRound();
      return;
    }
    renderPlay(state);
  }, 1000);
}

function endRound() {
  stopTimer();
  soundEnd();
  if (state.score > best) {
    best = state.score;
    state.best = best;
    try {
      window.localStorage.setItem('rantai-kata-best', String(best));
    } catch {
      // Penyimpanan tidak tersedia: skor terbaik hanya untuk sesi ini.
    }
  }
  renderEnd(state);
}

function submitWord() {
  const input = document.getElementById('word-input');
  const word = cleanWord(input.value);
  input.value = '';
  input.focus();
  if (word.length === 0) return;
  const check = validateWord(word, state.chain);
  if (!check.ok) {
    state.feedback = { text: check.reason, ok: false };
    soundBad();
    renderPlay(state);
    return;
  }
  const { points, bonus, multiplier } = scoreWord(word, state.chain.length, state.bonusLetter);
  const gained = points + bonus;
  state.chain.push(word);
  state.score += gained;
  if (gained > state.bestPoints) {
    state.bestWord = word;
    state.bestPoints = gained;
  }
  const bonusText = bonus > 0 ? ` (termasuk bonus huruf ${state.bonusLetter.toUpperCase()} +${bonus})` : '';
  state.feedback = {
    text: `Benar! "${word}" +${gained} — rantai ${state.chain.length} kata, pengali x${multiplier}.${bonusText}`,
    ok: true,
  };
  soundGood();
  renderPlay(state);
}

function startRound() {
  const keepBest = state.best;
  Object.assign(state, freshState(), { best: keepBest });
  renderPlay(state);
  startTimer();
  document.getElementById('word-input').focus();
}

function showHint() {
  const hints = hintWords(state.chain, state.chain);
  const box = document.getElementById('hint');
  box.textContent = hints.length === 0 ? 'Tidak ada saran.' : `Coba: ${hints.join(', ')}`;
}

// ---- masuk: mode screenshot atau mode main biasa ----
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  const staged = stageShot(shot);
  staged.best = best;
  if (staged.screen === 'play') renderPlay(staged);
  else if (staged.screen === 'end') renderEnd(staged);
  else {
    showScreen('title');
    renderBest(best);
  }
} else {
  showScreen('title');
  renderBest(best);
  document.getElementById('start-btn').addEventListener('click', () => {
    startRound();
  });
  document.getElementById('send-btn').addEventListener('click', () => {
    submitWord();
  });
  document.getElementById('word-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') submitWord();
  });
  document.getElementById('hint-btn').addEventListener('click', () => {
    showHint();
  });
  document.getElementById('again-btn').addEventListener('click', () => {
    startRound();
  });
  document.getElementById('title-btn').addEventListener('click', () => {
    showScreen('title');
    renderBest(best);
  });
}
