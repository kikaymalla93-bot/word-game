// RANTAI KATA — aturan rantai dan skor. Satu-satunya tempat aturan main
// diputuskan, supaya render dan shot memakai aturan yang sama.
import { WORD_SET, wordsStartingWith } from './words.js';

export const ROUND_SECONDS = 90;
export const MIN_WORD_LENGTH = 3;

/** Bersihkan ketikan pemain menjadi huruf kecil a-z saja. */
export function cleanWord(raw) {
  return String(raw ?? '').toLowerCase().replace(/[^a-z]/g, '');
}

/** Huruf yang harus mengawali kata berikutnya, atau null kalau rantai kosong. */
export function requiredLetter(chain) {
  if (chain.length === 0) return null;
  return chain[chain.length - 1].slice(-1);
}

/** Pengali skor dari panjang rantai: naik 0.5 tiap 3 tautan, mentok 3x. */
export function chainMultiplier(chainLength) {
  return Math.min(3, 1 + Math.floor(chainLength / 3) * 0.5);
}

/**
 * Nilai sebuah kata yang sah: panjang x 10, dikali pengali rantai, ditambah
 * bonus 50 kalau kata mengandung huruf bonus ronde ini.
 */
export function scoreWord(word, chainLength, bonusLetter) {
  const base = word.length * 10;
  const points = Math.round(base * chainMultiplier(chainLength));
  const bonus = bonusLetter && word.includes(bonusLetter) ? 50 : 0;
  return { points, bonus, multiplier: chainMultiplier(chainLength) };
}

/**
 * Periksa kata pemain. Mengembalikan { ok: true, ... } atau
 * { ok: false, reason } dengan alasan yang tampil di layar.
 */
export function validateWord(word, chain) {
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, reason: `Kata minimal ${MIN_WORD_LENGTH} huruf.` };
  }
  if (!WORD_SET.has(word)) {
    return { ok: false, reason: `"${word}" tidak ada di kamus Rantai Kata.` };
  }
  if (chain.includes(word)) {
    return { ok: false, reason: `"${word}" sudah dipakai di ronde ini.` };
  }
  const need = requiredLetter(chain);
  if (need !== null && word[0] !== need) {
    return {
      ok: false,
      reason: `Kata harus diawali huruf "${need.toUpperCase()}" (huruf terakhir "${chain[chain.length - 1]}").`,
    };
  }
  return { ok: true };
}

/** Saran kata untuk layar: beberapa kata yang diawali huruf yang dibutuhkan. */
export function hintWords(chain, used) {
  const need = requiredLetter(chain);
  if (need === null) return [];
  return wordsStartingWith(need).filter((w) => !used.includes(w)).slice(0, 3);
}

/** Rantai terpanjang dalam satu ronde adalah jumlah kata yang tersambung. */
export function longestChain(chain) {
  return chain.length;
}
