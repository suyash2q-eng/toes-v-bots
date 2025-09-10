const boxes = document.querySelectorAll(".box");
const resetBtn = document.getElementById("reset-btn");
const newBtn = document.getElementById("new-btn");
const msgContainer = document.querySelector(".msg-container");
const msg = document.getElementById("msg");
const difficultySelect = document.getElementById("difficulty");
const modeSelect = document.getElementById("mode");
const difficultyContainer = document.getElementById("difficulty-container");

let turnO = false; // false = X's turn, true = O's turn
let gameOver = false;

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Reset
function resetGame() {
  turnO = false;
  gameOver = false;
  boxes.forEach((box) => {
    box.innerText = "";
    box.disabled = false;
  });
  msgContainer.classList.add("hide");
}

function disableBoxes() {
  boxes.forEach((box) => (box.disabled = true));
}

// ✅ Updated Winner Message
function showWinner(winner) {
  let mode = modeSelect.value;

  if (mode === "pvb") {
    if (winner === "X") {
      msg.innerText = "You Won 🎉";
    } else if (winner === "O") {
      msg.innerText = "You Lost 😢";
    } else {
      msg.innerText = "It's a Draw!";
    }
  } else {
    msg.innerText = winner === "Draw" ? "It's a Draw!" : `Winner: ${winner}`;
  }

  msgContainer.classList.remove("hide");
  disableBoxes();
  gameOver = true;
}

// Pure winner check (no UI change, used for minimax)
function evaluateBoard() {
  for (let pattern of winPatterns) {
    let [a, b, c] = pattern;
    let val1 = boxes[a].innerText;
    let val2 = boxes[b].innerText;
    let val3 = boxes[c].innerText;

    if (val1 && val1 === val2 && val2 === val3) {
      return val1; // "X" or "O"
    }
  }
  if ([...boxes].every((box) => box.innerText !== "")) {
    return "Draw";
  }
  return null;
}

// Actual checkWinner for UI/game
function checkWinner() {
  let result = evaluateBoard();
  if (result) {
    showWinner(result);
    return true;
  }
  return false;
}

// Easy AI = random
function easyMove() {
  let emptyBoxes = [...boxes].filter((b) => b.innerText === "");
  if (emptyBoxes.length === 0) return;
  let choice = emptyBoxes[Math.floor(Math.random() * emptyBoxes.length)];
  choice.innerText = "O";
  choice.disabled = true;
}

// Normal AI = 50% random, 50% best move
function normalMove() {
  if (Math.random() < 0.5) {
    easyMove();
  } else {
    bestMove();
  }
}

// Hard AI = minimax
function bestMove() {
  let bestScore = -Infinity;
  let move;
  for (let i = 0; i < boxes.length; i++) {
    if (boxes[i].innerText === "") {
      boxes[i].innerText = "O";
      let score = minimax(false);
      boxes[i].innerText = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  if (move !== undefined) {
    boxes[move].innerText = "O";
    boxes[move].disabled = true;
  }
}

function minimax(isMaximizing) {
  let result = evaluateBoard();
  if (result !== null) {
    if (result === "X") return -1;
    if (result === "O") return 1;
    if (result === "Draw") return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].innerText === "") {
        boxes[i].innerText = "O";
        let score = minimax(false);
        boxes[i].innerText = "";
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].innerText === "") {
        boxes[i].innerText = "X";
        let score = minimax(true);
        boxes[i].innerText = "";
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

// Bot move
function botMove() {
  if (gameOver) return;
  let difficulty = difficultySelect.value;
  if (difficulty === "easy") easyMove();
  else if (difficulty === "normal") normalMove();
  else if (difficulty === "hard") bestMove();

  if (!checkWinner()) {
    turnO = false; // back to player
  }
}

// Player click
boxes.forEach((box) => {
  box.addEventListener("click", () => {
    if (gameOver || box.innerText !== "") return;

    let mode = modeSelect.value;

    // Player vs Player
    if (mode === "pvp") {
      if (!turnO) {
        box.innerText = "X";
        box.disabled = true;
        if (!checkWinner()) turnO = true;
      } else {
        box.innerText = "O";
        box.disabled = true;
        if (!checkWinner()) turnO = false;
      }
    }

    // Player vs Bot
    else {
      if (!turnO) {
        box.innerText = "X";
        box.disabled = true;
        if (!checkWinner()) {
          turnO = true;
          setTimeout(botMove, 400);
        }
      }
    }
  });
});

// Show/hide difficulty on mode change
modeSelect.addEventListener("change", () => {
  if (modeSelect.value === "pvp") {
    difficultyContainer.classList.add("hide");
  } else {
    difficultyContainer.classList.remove("hide");
  }
});

// Run once at start
if (modeSelect.value === "pvp") {
  difficultyContainer.classList.add("hide");
}

resetBtn.addEventListener("click", resetGame);
newBtn.addEventListener("click", resetGame);
