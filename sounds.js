// Simple sounds for moves, win, pause, reset, start
// We'll use Web Audio API for quick sound effects

const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioCtx();

function playSound(type) {
  let frequency;
  switch(type) {
    case 'move': frequency = 440; break;      // A4 note
    case 'win': frequency = 880; break;       // A5 note
    case 'pause': frequency = 220; break;     // A3 note
    case 'reset': frequency = 330; break;     // E4 note
    case 'start': frequency = 550; break;     // C#5 note
    default: return;
  }

  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.15);
}

window.playSound = playSound;
