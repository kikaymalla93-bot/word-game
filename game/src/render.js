// RANTAI KATA — menggambar layar dari state game ke DOM. Tidak ada aturan
// main di sini, hanya tampilan: layar mana yang terlihat dan apa isinya.
import { chainMultiplier, requiredLetter } from './chain.js';

const SCREENS = ['title', 'play', 'end'];

function el(id) {
  return document.getElementById(id);
}

/** Tampilkan satu layar, sembunyikan dua lainnya. */
export function showScreen(name) {
  for (const screen of SCREENS) {
    el(`screen-${screen}`).classList.toggle('hidden', screen !== name);
  }
}

/** Ubin huruf besar untuk huruf yang harus mengawali kata berikutnya. */
export function renderNeed(chain) {
  const need = requiredLetter(chain);
  const tile = el('need-letter');
  tile.textContent = need === null ? '?' : need.toUpperCase();
  el('need-text').textContent =
    need === null
      ? 'Kata pertama bebas — ketik kata apa saja!'
      : `Kata berikutnya harus diawali huruf "${need.toUpperCase()}"`;
}

/** Rantai kata sebagai ubin-ubin yang tersambung dengan panah. */
export function renderChain(chain) {
  const box = el('chain');
  box.innerHTML = '';
  chain.forEach((word, index) => {
    if (index > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      box.appendChild(arrow);
    }
    const tile = document.createElement('span');
    tile.className = 'chain-word';
    tile.textContent = word;
    box.appendChild(tile);
  });
  if (chain.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'chain-empty';
    empty.textContent = 'Rantaimu akan muncul di sini.';
    box.appendChild(empty);
  }
}

/** Skor, pengali, dan huruf bonus di kepala layar main. */
export function renderHud(state) {
  el('score').textContent = String(state.score);
  el('mult').textContent = `x${chainMultiplier(state.chain.length)}`;
  el('bonus-letter').textContent = state.bonusLetter.toUpperCase();
  const time = el('time');
  time.textContent = `${Math.ceil(state.timeLeft)} dtk`;
  time.classList.toggle('urgent', state.timeLeft <= 10);
}

/** Pesan benar/salah di bawah kolom ketik. */
export function renderFeedback(feedback) {
  const box = el('feedback');
  box.textContent = feedback.text;
  box.classList.toggle('good', feedback.ok === true);
  box.classList.toggle('bad', feedback.ok === false);
}

/** Daftar kata yang sudah dipakai di ronde ini. */
export function renderUsed(chain) {
  el('used').textContent =
    chain.length === 0 ? '—' : chain.map((w) => w).join('  ·  ');
}

/** Saran kata dari tombol petunjuk. */
export function renderHint(words) {
  el('hint').textContent =
    words.length === 0 ? 'Tidak ada saran.' : `Coba: ${words.join(', ')}`;
}

/** Seluruh layar main dari satu state. */
export function renderPlay(state) {
  showScreen('play');
  renderNeed(state.chain);
  renderChain(state.chain);
  renderHud(state);
  renderFeedback(state.feedback);
  renderUsed(state.chain);
}

/** Layar akhir ronde: skor, rantai terpanjang, kata terbaik, semua kata. */
export function renderEnd(state) {
  showScreen('end');
  el('final-score').textContent = String(state.score);
  el('final-chain').textContent = `${state.chain.length} kata`;
  el('final-best').textContent = state.bestWord === null ? '—' : state.bestWord;
  el('final-words').textContent =
    state.chain.length === 0 ? 'Tidak ada kata yang masuk.' : state.chain.join(' → ');
}

/** Skor terbaik yang tersimpan di judul. */
export function renderBest(best) {
  el('best-score').textContent = best > 0 ? `Skor terbaikmu: ${best}` : 'Belum ada skor — mainkan ronde pertamamu!';
}
