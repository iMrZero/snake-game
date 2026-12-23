function randomSpot(n) {
  const rand = Math.floor(Math.random() * n);
  return rand;
}

function renderShape() {
  let timer;
  let SCORE = 0;
  let LIVES = 5;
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
  let randIndex = randomSpot(COLS * ROWS);
  squares[randIndex].classList.add("spot");

  function drawSnake() {
    snake.innerHTML = "";
    for (const seg of snakeCoor) {
      const span = document.createElement("span");
      span.style.width = `${side}px`;
      span.style.height = `${side}px`;
      span.style.transform = `translate(${seg.x * side}px, ${seg.y * side}px)`;
      snake.appendChild(span);
    }
  }
  function tick() {
    console.log(LIVES);

    direction = nextDirection;
    const newHead = {
      x: snakeCoor[0].x + direction.x,
      y: snakeCoor[0].y + direction.y,
    };

    if (hitWall(newHead) || hitSelf(newHead)) {
      if (LIVES === 0) {
        clearInterval(timer);
        gameOver();
        return;
      }
      loseHeart();
      resetSnake();
      drawSnake();
      return;
    }
    snakeCoor.unshift(newHead);
    // snakeCoor.pop();

    drawSnake();
    eatFruit();
  }
  function eatFruit() {
    const spot = gameBoard.querySelector(".spot");
    if (!spot) return;
    const scoreElement = gameHead.querySelector("#score");
    const spotRect = spot.getBoundingClientRect();
    const snakeRect = snake.firstElementChild.getBoundingClientRect();
    const isSameCell =
      Math.abs(spotRect.x - snakeRect.x) < 2 &&
      Math.abs(spotRect.y - snakeRect.y) < 2;
    if (isSameCell) {
      spot.classList.remove("spot");
      randIndex = randomSpot(COLS * ROWS);
      squares[randIndex].classList.add("spot");
      scoreElement.innerHTML = ++SCORE;
    } else {
      snakeCoor.pop();
      drawSnake();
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
  }
  function gameOver() {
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
  function handleRestartGame(overlay, gameOver) {
    clearInterval(timer);
    const hearts = gameHead.querySelectorAll(".hearts .icon");
    hearts.forEach((heart) => heart.classList.remove("lose"));
    overlay.classList.remove("show");
    gameOver.classList.remove("show");
    LIVES = 5;
    SCORE = 0;
    resetSnake();
    drawSnake();
    timer = setInterval(tick, 240);
  }
  function handleKeyDown(e) {
    const chosen = DIRECTIONS[e.key];
    if (!chosen) return;

    const isOpposite = chosen.x === -direction.x && chosen.y === -direction.y;
    if (!isOpposite) {
      nextDirection = chosen;
    }
  }

  timer = setInterval(tick, 240);
  window.addEventListener("keydown", handleKeyDown);
  drawSnake();
}
window.addEventListener("DOMContentLoaded", renderShape);
