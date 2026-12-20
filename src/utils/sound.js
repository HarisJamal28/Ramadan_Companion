import chime from '../assets/sound.mp3';

let audio;
export function playChime() {
  try {
    audio ??= new Audio(chime);
    audio.volume = 0.15;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  } catch { /* ignore */ }
}
