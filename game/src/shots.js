// RANTAI KATA — adegan screenshot di balik ?shot=start|play|end. Setiap
// adegan memainkan aturan asli ke depan dari keadaan segar, dengan kata-kata
// yang sudah ditentukan, jadi gambarnya adalah tampilan game yang sebenarnya
// dan seed yang sama selalu memberi gambar yang sama.
import { scoreWord } from './chain.js';

const PLAY_CHAIN = [
  'mata', 'api', 'ikan', 'nasi', 'indah', 'hari', 'ibu',
];
const END_CHAIN = [
  'mata', 'api', 'ikan', 'nasi', 'indah', 'hari', 'ibu', 'udara', 'anak',
  'kuda', 'apel', 'laut',
];
const BONUS_LETTER = 'a';

/** Mainkan daftar kata lewat aturan skor asli, kembalikan skor dan kata terbaik. */
function replay(chain) {
  let score = 0;
  let bestWord = null;
  let bestPoints = -1;
  chain.forEach((word, index) => {
    const { points, bonus } = scoreWord(word, index, BONUS_LETTER);
    const total = points + bonus;
    score += total;
    if (total > bestPoints) {
      bestPoints = total;
      bestWord = word;
    }
  });
  return { score, bestWord };
}

function freshState() {
  return {
    screen: 'title',
    chain: [],
    score: 0,
    timeLeft: 90,
    bonusLetter: BONUS_LETTER,
    feedback: { text: '', ok: null },
    bestWord: null,
    best: 0,
  };
}

/**
 * Siapkan state untuk adegan bernama (start, play, end; nama lain = start).
 * Mengembalikan state yang siap dirender apa adanya.
 */
export function stageShot(name) {
  const state = freshState();
  if (name === 'play') {
    const { score, bestWord } = replay(PLAY_CHAIN);
    state.screen = 'play';
    state.chain = [...PLAY_CHAIN];
    state.score = score;
    state.bestWord = bestWord;
    state.timeLeft = 47;
    state.feedback = {
      text: 'Benar! "ibu" +60 — rantai 7 kata, pengali x2.',
      ok: true,
    };
    return state;
  }
  if (name === 'end') {
    const { score, bestWord } = replay(END_CHAIN);
    state.screen = 'end';
    state.chain = [...END_CHAIN];
    state.score = score;
    state.bestWord = bestWord;
    state.timeLeft = 0;
    state.feedback = { text: '', ok: null };
    return state;
  }
  return state;
}
