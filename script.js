const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// =====================
// ŽOGICA
// =====================
let x;
let y;
let dx;
let dy;
const r = 10;
const difficultySpeeds = {
  easy: 2.5,
  normal: 3.5,
  hard: 4.8
};
let ballSpeed = difficultySpeeds.normal;

// =====================
// PLOŠČEK
// =====================
let paddlex;
let paddleh;
let paddlew;
const f = 10;

// =====================
// TIPKE
// =====================
let rightDown = false;
let leftDown = false;

// =====================
// OPEKE
// =====================
let bricks;
let NROWS;
let NCOLS;
let BRICKWIDTH;
let BRICKHEIGHT;
let PADDING;

// =====================
// BARVE
// =====================
const rowcolors = [
  "#ffb703",
  "#fb8500",
  "#e85d04",
  "#dc2f02",
  "#9d0208"
];

const paddlecolor = "#111111";

const brickImage = new Image();
let brickImageLoaded = false;
brickImage.onload = function () {
  brickImageLoaded = true;

  if (!isGameRunning) {
    drawFrame();
  }
};
brickImage.src = "brick.png";

// =====================
// IGRA
// =====================
let intervalId;
let timerId;
let gameOver = false;
let gameWon = false;
let hasGameStarted = false;
let isPaused = false;
let isGameRunning = false;

// =====================
// ČAS IN TOČKE
// =====================
let sekunde = 0;
let izpisTimer = "00:00";
let tocke = 0;

// =====================
// RISANJE
// =====================
function clear() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
}

function roundRect(ctx, x, y, width, height, radius) {
  roundedRectPath(ctx, x, y, width, height, radius);
  ctx.fill();
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function strokeRoundRect(ctx, x, y, width, height, radius) {
  roundedRectPath(ctx, x, y, width, height, radius);
  ctx.stroke();
}

function circle(x, y, r) {
  ctx.fillStyle = "#ff8c1a";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(x - r / 3, y - r / 3, r / 4, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.fill();
}

// =====================
// INICIALIZACIJA
// =====================
function getSelectedBallSpeed() {
  const difficultySelect = document.getElementById("difficultySelect");

  if (!difficultySelect) {
    return difficultySpeeds.normal;
  }

  return difficultySpeeds[difficultySelect.value] || difficultySpeeds.normal;
}

function normalizeBallSpeed() {
  const length = Math.sqrt(dx * dx + dy * dy);

  if (length === 0) {
    dx = ballSpeed / Math.SQRT2;
    dy = -ballSpeed / Math.SQRT2;
    return;
  }

  dx = (dx / length) * ballSpeed;
  dy = (dy / length) * ballSpeed;
}

function changeDifficulty() {
  ballSpeed = getSelectedBallSpeed();

  if (hasGameStarted && !gameOver && !gameWon) {
    normalizeBallSpeed();
  }
}

function initBall() {
  ballSpeed = getSelectedBallSpeed();
  x = WIDTH / 2;
  y = HEIGHT - 60;

  dx = ballSpeed / Math.SQRT2;
  dy = -ballSpeed / Math.SQRT2;
}

function initPaddle() {
  paddlew = 90;
  paddleh = 12;
  paddlex = (WIDTH - paddlew) / 2;
}

function initBricks() {
  NROWS = 4;
  NCOLS = 7;
  PADDING = 3;
  BRICKHEIGHT = 24;
  BRICKWIDTH = (WIDTH - (NCOLS + 1) * PADDING) / NCOLS;

  bricks = new Array(NROWS);

  for (let i = 0; i < NROWS; i++) {
    bricks[i] = new Array(NCOLS);
    for (let j = 0; j < NCOLS; j++) {
      bricks[i][j] = 1;
    }
  }
}

function resetGameData() {
  gameOver = false;
  gameWon = false;
  hasGameStarted = false;
  isPaused = false;
  isGameRunning = false;
  rightDown = false;
  leftDown = false;

  initBall();
  initPaddle();
  initBricks();

  sekunde = 0;
  izpisTimer = "00:00";
  document.getElementById("cas").textContent = izpisTimer;

  tocke = 0;
  document.getElementById("tocke").textContent = tocke;

  updateStartPauseButton();
}

function resetGame() {
  stopGameLoop();
  resetGameData();
  drawFrame();
}

function stopGameLoop() {
  clearInterval(intervalId);
  clearInterval(timerId);
  intervalId = null;
  timerId = null;
  isGameRunning = false;
  rightDown = false;
  leftDown = false;
}

function startGameLoop() {
  stopGameLoop();
  isGameRunning = true;
  intervalId = setInterval(draw, 10);
  timerId = setInterval(timer, 1000);
}

function startGame() {
  resetGameData();
  hasGameStarted = true;
  isPaused = false;
  startGameLoop();
  updateStartPauseButton();
}

function pauseGame() {
  if (!hasGameStarted || gameOver || gameWon) {
    return;
  }

  stopGameLoop();
  isPaused = true;
  updateStartPauseButton();
}

function resumeGame() {
  if (!hasGameStarted || gameOver || gameWon) {
    return;
  }

  isPaused = false;
  startGameLoop();
  updateStartPauseButton();
}

function toggleStartPause() {
  if (!hasGameStarted || gameOver || gameWon) {
    startGame();
  } else if (isPaused) {
    resumeGame();
  } else {
    pauseGame();
  }
}

function updateStartPauseButton() {
  const startPauseBtn = document.getElementById("startPauseBtn");

  if (!startPauseBtn) {
    return;
  }

  if (!hasGameStarted || gameOver || gameWon) {
    startPauseBtn.textContent = "Start";
  } else if (isPaused) {
    startPauseBtn.textContent = "Nadaljuj";
  } else {
    startPauseBtn.textContent = "Pavza";
  }
}

// =====================
// TIMER
// =====================
function timer() {
  if (isGameRunning && !gameOver && !gameWon) {
    sekunde++;

    let sekundeI = sekunde % 60;
    let minuteI = Math.floor(sekunde / 60);

    sekundeI = sekundeI > 9 ? sekundeI : "0" + sekundeI;
    minuteI = minuteI > 9 ? minuteI : "0" + minuteI;

    izpisTimer = minuteI + ":" + sekundeI;
    document.getElementById("cas").textContent = izpisTimer;
  }
}

// =====================
// TIPKOVNICA
// =====================
function onKeyDown(evt) {
  const key = evt.key.toLowerCase();

  if (evt.key === "ArrowRight" || key === "d") {
    rightDown = true;
    evt.preventDefault();
  } else if (evt.key === "ArrowLeft" || key === "a") {
    leftDown = true;
    evt.preventDefault();
  }
}

function onKeyUp(evt) {
  const key = evt.key.toLowerCase();

  if (evt.key === "ArrowRight" || key === "d") {
    rightDown = false;
  } else if (evt.key === "ArrowLeft" || key === "a") {
    leftDown = false;
  }
}

document.addEventListener("keydown", onKeyDown);
document.addEventListener("keyup", onKeyUp);

// =====================
// PREVERJANJE
// =====================
function allBricksBroken() {
  for (let i = 0; i < NROWS; i++) {
    for (let j = 0; j < NCOLS; j++) {
      if (bricks[i][j] > 0) {
        return false;
      }
    }
  }
  return true;
}

// =====================
// SWEETALERT
// =====================
async function showIntroPopup() {
  await Swal.fire({
    title: "Brick Rush",
    html: `
      <p><b>Avtor:</b> Aljaž Podgornik, 4.Ra</p>
      <p>Premikaj plošček s puščicama ali tipkama A/D.</p>
      <p>Razbij vse opeke in ne spusti žogice.</p>
    `,
    icon: "info",
    confirmButtonText: "V redu"
  });
}

async function showGameOverPopup() {
  await Swal.fire({
    title: "Konec igre",
    html: `
      <p><b>Točke:</b> ${tocke}</p>
      <p><b>Čas:</b> ${izpisTimer}</p>
    `,
    icon: "error",
    confirmButtonText: "Igraj znova",
    allowOutsideClick: false,
    allowEscapeKey: false
  });

  resetGame();
}

async function showWinPopup() {
  await Swal.fire({
    title: "Zmaga!",
    html: `
      <p>Razbil si vse opeke.</p>
      <p><b>Točke:</b> ${tocke}</p>
      <p><b>Čas:</b> ${izpisTimer}</p>
    `,
    icon: "success",
    confirmButtonText: "Nova igra",
    allowOutsideClick: false,
    allowEscapeKey: false
  });

  resetGame();
}

async function confirmRestart() {
  const result = await Swal.fire({
    title: "Ponovni začetek?",
    text: "Trenutna igra se bo ponastavila.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Da, resetiraj",
    cancelButtonText: "Prekliči"
  });

  if (result.isConfirmed) {
    resetGame();
  }
}

// =====================
// RISANJE OPEK
// =====================
function drawBricks() {
  for (let i = 0; i < NROWS; i++) {
    for (let j = 0; j < NCOLS; j++) {
      if (bricks[i][j] === 1) {
        const bx = (j * (BRICKWIDTH + PADDING)) + PADDING;
        const by = (i * (BRICKHEIGHT + PADDING)) + PADDING;

        if (brickImageLoaded) {
          ctx.save();
          roundedRectPath(ctx, bx, by, BRICKWIDTH, BRICKHEIGHT, 8);
          ctx.clip();
          ctx.drawImage(brickImage, bx, by, BRICKWIDTH, BRICKHEIGHT);
          ctx.restore();
        } else {
          const baseColor = rowcolors[i];
          ctx.fillStyle = baseColor;
          roundRect(ctx, bx, by, BRICKWIDTH, BRICKHEIGHT, 8);
        }

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#3b332d";
        strokeRoundRect(ctx, bx + 1, by + 1, BRICKWIDTH - 2, BRICKHEIGHT - 2, 7);
      }
    }
  }
}

function drawFrame(dynamicR = r) {
  clear();

  // žogica
  circle(x, y, dynamicR);

  // plošček
  ctx.fillStyle = paddlecolor;
  roundRect(ctx, paddlex, HEIGHT - paddleh - 2, paddlew, paddleh, 8);

  // opeke
  drawBricks();
}

// =====================
// GLAVNA ZANKA
// =====================
function draw() {
  // premik ploščka
  if (rightDown) {
    if (paddlex + paddlew < WIDTH) {
      paddlex += 6;
    } else {
      paddlex = WIDTH - paddlew;
    }
  } else if (leftDown) {
    if (paddlex > 0) {
      paddlex -= 6;
    } else {
      paddlex = 0;
    }
  }

  drawFrame();

  // zadetek v opeko
  const rowheight = BRICKHEIGHT + PADDING;
  const colwidth = BRICKWIDTH + PADDING;
  const row = Math.floor(y / rowheight);
  const col = Math.floor(x / colwidth);

  if (
    y < NROWS * rowheight &&
    row >= 0 &&
    row < NROWS &&
    col >= 0 &&
    col < NCOLS &&
    bricks[row][col] === 1
  ) {
    dy = -dy;
    bricks[row][col] = 0;
    tocke += 1;
    document.getElementById("tocke").textContent = tocke;
  }

  // odboj od sten
  if (x + dx > WIDTH - r || x + dx < r) {
    dx = -dx;
  }

  if (y + dy < r) {
    dy = -dy;
  } else if (y + dy > HEIGHT - (r + f)) {
    // odboj od ploščka
    if (x > paddlex && x < paddlex + paddlew) {
      let hit = (x - (paddlex + paddlew / 2)) / (paddlew / 2);

      dx = hit * ballSpeed;
      dy = -Math.abs(dy);
      normalizeBallSpeed();
    } else if (y + dy > HEIGHT - r) {
      gameOver = true;
      stopGameLoop();
      updateStartPauseButton();
      showGameOverPopup();
      return;
    }
  }

  x += dx;
  y += dy;

  // zmaga
  if (allBricksBroken()) {
    gameWon = true;
    stopGameLoop();
    updateStartPauseButton();
    showWinPopup();
  }
}

// =====================
// GUMBA
// =====================
document.getElementById("startPauseBtn").addEventListener("click", toggleStartPause);
document.getElementById("restartBtn").addEventListener("click", confirmRestart);
document.getElementById("difficultySelect").addEventListener("change", changeDifficulty);
document.getElementById("infoBtn").addEventListener("click", showIntroPopup);

// =====================
// ZAČETEK
// =====================
resetGameData();
drawFrame();
