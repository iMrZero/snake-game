function randomSpot(n) {
  const rand = Math.floor(Math.random() * n);
  return rand;
}

function renderShape() {
  // for mobile
  let touchStartX = 0;
  let touchStartY = 0;
  const MIN_SWIPE = 24;

  let SCORE = 0;
  let LIVES = 5;
  const STEP_MS = 240;
  const COLS = 20;
  const ROWS = 24;
  const DIRECTIONS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
  };
  let snakeCoor = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  let direction = DIRECTIONS.ArrowRight; // start moving right
  let nextDirection = direction;
  let lastStepTime = 0;
  let rafId = null;
  let prevSnakeCoor = snakeCoor.map((seg) => ({ ...seg }));
  let spotCoor = { x: 0, y: 0 };
  let isGameOver = false;

  const game = document.querySelector(".game");
  const gameBoard = game.querySelector(".game__board");
  const gameHead = game.querySelector(".game__head");
  const snake = gameBoard.querySelector(".snake");
  const side = gameBoard.clientWidth / COLS;

  gameBoard.style.gridTemplateColumns = `repeat(${COLS}, ${side}px)`;

  for (let i = 0; i < COLS * ROWS; i++) {
    const span = document.createElement("span");
    span.classList.add("square");
    span.style.width = `${side}px`;
    span.style.height = `${side}px`;
    gameBoard.appendChild(span);
  }
  // pick a random spot
  const squares = gameBoard.querySelectorAll(".square");
  placeSpot();

  function gameLoop(timestamp) {
    if (isGameOver) return;
    if (!lastStepTime) lastStepTime = timestamp;
    const elapsed = timestamp - lastStepTime;
    console.log({ timestamp, elapsed });
    if (elapsed >= STEP_MS) {
      lastStepTime = timestamp - (elapsed % STEP_MS);
      prevSnakeCoor = snakeCoor.map((seg) => ({ ...seg }));
      tick();
    }
    const progress = Math.min((timestamp - lastStepTime) / STEP_MS, 1);
    drawSnake(progress);
    rafId = requestAnimationFrame(gameLoop);
  }
  function drawSnake(progress = 1) {
    while (snake.children.length < snakeCoor.length) {
      const span = document.createElement("span");
      span.style.width = `${side}px`;
      span.style.height = `${side}px`;
      snake.appendChild(span);
    }
    while (snake.children.length > snakeCoor.length) {
      snake.lastElementChild.remove();
    }

    for (let i = 0; i < snakeCoor.length; i++) {
      const curr = snakeCoor[i];
      const prev = prevSnakeCoor[i] ?? prevSnakeCoor.at(-1) ?? curr;

      const interpX = prev.x + (curr.x - prev.x) * progress;
      const interpY = prev.y + (curr.y - prev.y) * progress;

      snake.children[i].style.transform =
        `translate(${interpX * side}px, ${interpY * side}px)`;
    }
  }
  function tick() {
    direction = nextDirection;
    const newHead = {
      x: snakeCoor[0].x + direction.x,
      y: snakeCoor[0].y + direction.y,
    };

    if (hitWall(newHead) || hitSelf(newHead)) {
      loseHeart();
      if (LIVES === 0) {
        cancelAnimationFrame(rafId);
        gameOver();
        return;
      }
      resetSnake();
      drawSnake();
      return;
    }
    snakeCoor.unshift(newHead);
    eatFruit();
  }
  function placeSpot() {
    const prevIndex = spotCoor.y * COLS + spotCoor.x;
    squares[prevIndex].classList.remove("spot");

    let candidate;
    do {
      candidate = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
      };
    } while (
      snakeCoor.some((seg) => seg.x === candidate.x && seg.y === candidate.y)
    );

    spotCoor = candidate;
    const nextIndex = spotCoor.y * COLS + spotCoor.x;
    squares[nextIndex].classList.add("spot");
  }
  function eatFruit() {
    const head = snakeCoor[0];
    const isSameCell = head.x === spotCoor.x && head.y === spotCoor.y;
    const score = gameHead.querySelector("#score");

    score.textContent = SCORE;
    if (isSameCell) {
      SCORE++;
      placeSpot();
    } else {
      snakeCoor.pop();
    }
  }
  function loseHeart() {
    if (LIVES <= 0) return;
    LIVES--;
    const hearts = gameHead.querySelectorAll(".hearts .icon");
    hearts[LIVES]?.classList.add("lose");
  }
  function hitWall(head) {
    return head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
  }
  function hitSelf(head) {
    return snakeCoor.some((seg) => seg.x === head.x && seg.y === head.y);
  }
  function resetSnake() {
    snakeCoor = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    direction = DIRECTIONS.ArrowRight; // start moving right
    nextDirection = direction;
    prevSnakeCoor = snakeCoor.map((seg) => ({ ...seg }));
  }
  function gameOver() {
    cancelAnimationFrame(rafId);
    isGameOver = true;

    const gameOverEl = game.querySelector(".game__over");
    const score = gameOverEl.querySelector(".score");
    const overlay = game.querySelector(".overlay");
    const restartGame = gameOverEl.querySelector("#restart-game");

    gameOverEl.classList.add("show");
    overlay.classList.add("show");
    score.textContent = SCORE;

    restartGame.addEventListener(
      "click",
      () => handleRestartGame(overlay, gameOverEl),
      { once: true },
    );
  }
  function handleRestartGame(overlay, gameOverEl) {
    cancelAnimationFrame(rafId);
    const hearts = gameHead.querySelectorAll(".hearts .icon");
    hearts.forEach((heart) => heart.classList.remove("lose"));
    overlay.classList.remove("show");
    gameOverEl.classList.remove("show");

    LIVES = 5;
    SCORE = 0;
    isGameOver = false;
    resetSnake();
    placeSpot();
    drawSnake();

    lastStepTime = 0;
    rafId = requestAnimationFrame(gameLoop);
  }
  function changeDirection(chosen) {
    if (!chosen) return;
    const isOpposite = chosen.x === -direction.x && chosen.y === -direction.y;
    if (!isOpposite) {
      nextDirection = chosen;
    }
  }
  function handleKeyDown(e) {
    changeDirection(DIRECTIONS[e.key]);
  }
  lastStepTime = 0;
  rafId = requestAnimationFrame(gameLoop);
  window.addEventListener("keydown", handleKeyDown);

  // handle mobile touch
  gameBoard.addEventListener(
    "touchstart",
    (e) => {
      const touch = e.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    },
    { passive: true },
  );

  gameBoard.addEventListener(
    "touchend",
    (e) => {
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;

      // Ignore tiny taps
      if (Math.abs(dx) < MIN_SWIPE && Math.abs(dy) < MIN_SWIPE) return;

      if (Math.abs(dx) > Math.abs(dy)) {
        changeDirection(dx > 0 ? DIRECTIONS.ArrowRight : DIRECTIONS.ArrowLeft);
      } else {
        changeDirection(dy > 0 ? DIRECTIONS.ArrowDown : DIRECTIONS.ArrowUp);
      }
    },
    { passive: true },
  );
  drawSnake();
}
window.addEventListener("DOMContentLoaded", renderShape);
