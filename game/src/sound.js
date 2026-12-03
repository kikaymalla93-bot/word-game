// RANTAI KATA — suara sederhana lewat WebAudio, tanpa file eksternal.
// Semua bunyi dibuat di tempat; tidak ada request jaringan.
let audio = null;

function context() {
  if (audio === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audio = new Ctor();
  }
  if (audio.state === 'suspended') void audio.resume();
  return audio;
}

function blip(freq, seconds, when = 0, type = 'sine', gain = 0.08) {
  const ctx = context();
  if (ctx === null) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + when);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + seconds + 0.02);
}

/** Bunyi kata benar: dua nada naik. */
export function soundGood() {
  blip(523, 0.12);
  blip(784, 0.18, 0.1);
}

/** Bunyi kata salah: nada rendah pendek. */
export function soundBad() {
  blip(160, 0.2, 0, 'square', 0.05);
}

/** Bunyi ronde selesai: tiga nada. */
export function soundEnd() {
  blip(392, 0.15);
  blip(523, 0.15, 0.14);
  blip(659, 0.3, 0.28);
}

/** Bunyi detak saat waktu hampir habis. */
export function soundTick() {
  blip(880, 0.06, 0, 'sine', 0.04);
}
