const mazeEl = document.getElementById('maze');
const timerEl = document.getElementById('timer');
const movesEl = document.getElementById('moves');
const scoreEl = document.getElementById('score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

const rows = 10, cols = 10;
let mazeLayout = [];
let playerPos = { row: 0, col: 0 };
let goalPos = { row: 0, col: 0 };
let timer = 0;
let moves = 0;
let intervalId = null;
let gameStarted = false;
let gamePaused = false;
let dangerMode = true;
let maxTime = 30;

function generateMaze() {
  const maze = Array(rows).fill().map(() => Array(cols).fill(1));
  function carve(row, col) {
    maze[row][col] = 0;
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]].sort(() => Math.random() - 0.5);
    for (const [dr, dc] of dirs) {
      const nr = row + dr * 2, nc = col + dc * 2;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && maze[nr][nc] === 1) {
        maze[row + dr][col + dc] = 0;
        carve(nr, nc);
      }
    }
  }

  carve(1, 1);
  playerPos = { row: 1, col: 1 };

  for (let r = rows - 2; r > 0; r--) {
    for (let c = cols - 2; c > 0; c--) {
      if (maze[r][c] === 0) {
        maze[r][c] = 2;
        goalPos = { row: r, col: c };
        r = 0;
        break;
      }
    }
  }

  return maze;
}

function drawMaze() {
  mazeEl.innerHTML = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (mazeLayout[r][c] === 1) cell.classList.add('wall');
      else if (mazeLayout[r][c] === 2) cell.classList.add('goal');
      else cell.classList.add('path');
      if (r === playerPos.row && c === playerPos.col) cell.classList.add('player');
      mazeEl.appendChild(cell);
    }
  }
}

function updateTimer() {
  if (dangerMode) {
    timer--;
    if (timer <= 0) {
      clearInterval(intervalId);
      alert("💥 Time's up! You lost.");
      resetGame();
      return;
    }
  } else {
    timer++;
  }
  timerEl.textContent = timer;
}

function movePlayer(dr, dc) {
  if (!gameStarted || gamePaused) return;
  const newRow = playerPos.row + dr, newCol = playerPos.col + dc;
  if (mazeLayout[newRow]?.[newCol] !== 1) {
    playerPos = { row: newRow, col: newCol };
    moves++;
    movesEl.textContent = moves;
    drawMaze();
    playSound('move');
    if (mazeLayout[newRow][newCol] === 2) {
      clearInterval(intervalId);
      let finalScore = moves * 10 + (dangerMode ? (maxTime - timer) : timer);
      scoreEl.textContent = finalScore;
      playSound('win');
      setTimeout(() => {
        alert(`🎉 You reached the goal!\nTime: ${dangerMode ? maxTime - timer : timer}s\nMoves: ${moves}\nScore: ${finalScore}`);
        resetGame();
      }, 200);
    }
  }
}

function resetGame() {
  clearInterval(intervalId);
  mazeLayout = generateMaze();
  drawMaze();
  timer = dangerMode ? maxTime : 0;
  moves = 0;
  gameStarted = false;
  gamePaused = false;
  pauseBtn.textContent = 'Pause';
  timerEl.textContent = timer;
  movesEl.textContent = 0;
  scoreEl.textContent = 0;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  resetBtn.disabled = true;
  document.getElementById('modeDisplay').textContent =
    dangerMode ? `🧨 Danger Mode: Finish in ${maxTime}s!` : '🎮 Free Mode';
}

startBtn.onclick = () => {
  if (gameStarted) return;
  gameStarted = true;
  intervalId = setInterval(updateTimer, 1000);
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  resetBtn.disabled = false;
  timer = dangerMode ? maxTime : 0;
  timerEl.textContent = timer;
  playSound('start');
};

pauseBtn.onclick = () => {
  if (!gameStarted) return;
  gamePaused = !gamePaused;
  pauseBtn.textContent = gamePaused ? 'Resume' : 'Pause';
  if (gamePaused) {
    clearInterval(intervalId);
    playSound('pause');
  } else {
    intervalId = setInterval(updateTimer, 1000);
  }
};

resetBtn.onclick = () => {
  resetGame();
  playSound('reset');
};

document.addEventListener('keydown', (e) => {
  if (!gameStarted || gamePaused) return;

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault(); // prevent page scrolling
  }

  switch (e.key) {
    case "ArrowUp":
      movePlayer(-1, 0);
      break;
    case "ArrowDown":
      movePlayer(1, 0);
      break;
    case "ArrowLeft":
      movePlayer(0, -1);
      break;
    case "ArrowRight":
      movePlayer(0, 1);
      break;
  }
});

// Touch swipe support
let touchStartX = 0;
let touchStartY = 0;
const swipeThreshold = 50;

mazeEl.addEventListener('touchstart', (e) => {
  if (!gameStarted || gamePaused) return;
  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
});

mazeEl.addEventListener('touchend', (e) => {
  if (!gameStarted || gamePaused) return;
  const touch = e.changedTouches[0];
  const dx = touch.clientX - touchStartX;
  const dy = touch.clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > swipeThreshold) movePlayer(0, 1);
    else if (dx < -swipeThreshold) movePlayer(0, -1);
  } else {
    if (dy > swipeThreshold) movePlayer(1, 0);
    else if (dy < -swipeThreshold) movePlayer(-1, 0);
  }
});

// Initialize game
resetGame();
