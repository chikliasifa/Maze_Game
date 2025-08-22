// This file is simple for now but can be extended for extra controls or toggles
// Example toggle for Danger Mode on/off

const modeDisplay = document.getElementById('modeDisplay');

function toggleDangerMode() {
  dangerMode = !dangerMode;
  modeDisplay.textContent = dangerMode
    ? `🧨 Danger Mode: Finish in ${maxTime}s!`
    : '🎮 Free Mode';
  resetGame();
}

window.toggleDangerMode = toggleDangerMode;  // Expose for console or future UI
