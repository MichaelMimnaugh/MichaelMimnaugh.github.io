/*
  Author: Michael Mimnaugh
  Filename: script.js
  Description: Interactive click-to-move chessboard engine for chess puzzles
*/

const PIECES = {
  wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
  bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟"
};

const PUZZLES = {
  1: {
    // Puzzle 1: Royal Fork (White Knight on e5 moves to f7, forking King on h8 and Queen on d8)
    initialPosition: {
      h8: "bK", d8: "bQ", a8: "bR",
      a7: "bP", b7: "bP", g7: "bP",
      e5: "wN",
      a2: "wP", b2: "wP", f2: "wP", g2: "wP", h2: "wP",
      a1: "wR", h1: "wR", g1: "wK"
    },
    solutionFrom: "e5",
    solutionTo: "f7",
    successMsg: "Correct! Nf7+ forks Black's King on h8 and Queen on d8!"
  },
  2: {
    // Puzzle 2: Back-Rank Checkmate (Black's Rook is on b2, leaving d8 undefended for Rd8#)
    initialPosition: {
      g8: "bK",
      f7: "bP", g7: "bP", h7: "bP",
      a6: "bP",
      b2: "bR", a2: "wP", f2: "wP", g2: "wP", h2: "wP",
      d1: "wR", g1: "wK"
    },
    solutionFrom: "d1",
    solutionTo: "d8",
    successMsg: "Checkmate! Rd8# traps Black's King behind its own pawns on the back rank!"
  }
};


const boardState = {};
const selectedSquare = { 1: null, 2: null };
const solvedState = { 1: false, 2: false };

function renderBoard(puzzleId) {
  const boardEl = document.getElementById("board" + puzzleId);
  if (!boardEl) return;

  boardEl.innerHTML = "";
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];

  ranks.forEach((rank, rIdx) => {
    files.forEach((file, fIdx) => {
      const squareName = file + rank;
      const squareEl = document.createElement("div");
      const isLight = (rIdx + fIdx) % 2 === 0;

      squareEl.className = "square " + (isLight ? "light" : "dark");
      squareEl.dataset.square = squareName;

      if (selectedSquare[puzzleId] === squareName) {
        squareEl.classList.add("selected");
      }

      // Add rank numbers on left edge and file letters on bottom edge
      if (fIdx === 0) {
        const rankLabel = document.createElement("span");
        rankLabel.className = "coord-rank";
        rankLabel.textContent = rank;
        squareEl.appendChild(rankLabel);
      }
      if (rIdx === 7) {
        const fileLabel = document.createElement("span");
        fileLabel.className = "coord-file";
        fileLabel.textContent = file;
        squareEl.appendChild(fileLabel);
      }

      const pieceCode = boardState[puzzleId][squareName];
      if (pieceCode) {
        const pieceSpan = document.createElement("span");
        pieceSpan.textContent = PIECES[pieceCode];
        squareEl.appendChild(pieceSpan);
      }

      squareEl.addEventListener("click", () => handleSquareClick(puzzleId, squareName));
      boardEl.appendChild(squareEl);
    });
  });
}

function handleSquareClick(puzzleId, squareName) {
  if (solvedState[puzzleId]) return;

  const feedbackBox = document.getElementById("feedback" + puzzleId);
  const clickedPiece = boardState[puzzleId][squareName];
  const currentSelected = selectedSquare[puzzleId];

  // If no piece is selected yet, allow selecting a White piece ('w...')
  if (!currentSelected) {
    if (clickedPiece && clickedPiece.startsWith("w")) {
      selectedSquare[puzzleId] = squareName;
      feedbackBox.textContent = "Selected " + squareName + ". Now click the destination square.";
      feedbackBox.style.color = "#1b263b";
      renderBoard(puzzleId);
    } else if (clickedPiece && clickedPiece.startsWith("b")) {
      feedbackBox.textContent = "It is White's turn to move! Click a White piece.";
      feedbackBox.style.color = "#b45309";
    }
    return;
  }

  // Clicking the same square deselects it
  if (currentSelected === squareName) {
    selectedSquare[puzzleId] = null;
    feedbackBox.textContent = "";
    renderBoard(puzzleId);
    return;
  }

  // Clicking another White piece switches selection
  if (clickedPiece && clickedPiece.startsWith("w")) {
    selectedSquare[puzzleId] = squareName;
    feedbackBox.textContent = "Selected " + squareName + ". Now click the destination square.";
    feedbackBox.style.color = "#1b263b";
    renderBoard(puzzleId);
    return;
  }

  // Attempt the move from currentSelected to squareName
  const puzzle = PUZZLES[puzzleId];
  const movingPiece = boardState[puzzleId][currentSelected];
  delete boardState[puzzleId][currentSelected];
  boardState[puzzleId][squareName] = movingPiece;
  selectedSquare[puzzleId] = null;
  renderBoard(puzzleId);

  const targetSquareEl = document.querySelector(`#board${puzzleId} [data-square="${squareName}"]`);

  if (currentSelected === puzzle.solutionFrom && squareName === puzzle.solutionTo) {
    solvedState[puzzleId] = true;
    if (targetSquareEl) targetSquareEl.classList.add("correct-move");
    feedbackBox.textContent = puzzle.successMsg;
    feedbackBox.style.color = "#15803d";
  } else {
    if (targetSquareEl) targetSquareEl.classList.add("wrong-move");
    feedbackBox.textContent = "Not quite (" + currentSelected + " to " + squareName + "). Click 'Reset Board' and try again!";
    feedbackBox.style.color = "#b91c1c";
  }
}

function resetPuzzle(puzzleId) {
  boardState[puzzleId] = { ...PUZZLES[puzzleId].initialPosition };
  selectedSquare[puzzleId] = null;
  solvedState[puzzleId] = false;
  const feedbackBox = document.getElementById("feedback" + puzzleId);
  if (feedbackBox) feedbackBox.textContent = "";
  renderBoard(puzzleId);
}

function toggleHint(puzzleId) {
  const hintText = document.getElementById("hint" + puzzleId);
  if (hintText.style.display === "none" || hintText.style.display === "") {
    hintText.style.display = "block";
  } else {
    hintText.style.display = "none";
  }
}

// Initialize both puzzle boards when the page loads
document.addEventListener("DOMContentLoaded", () => {
  resetPuzzle(1);
  resetPuzzle(2);
});
/* Opening Video Switcher for openings.html */
function showOpeningVideo(title, moves, fileBaseName) {
  const viewerCard = document.getElementById("opening-viewer");
  const titleEl = document.getElementById("opening-video-title");
  const movesEl = document.getElementById("opening-video-moves");
  const videoEl = document.getElementById("opening-video-player");
  const webmSource = document.getElementById("opening-source-webm");
  const mp4Source = document.getElementById("opening-source-mp4");

  if (!viewerCard || !videoEl) return;

  titleEl.textContent = title + " — Video Demonstration";
  movesEl.textContent = "Moves played: " + moves;

  webmSource.src = fileBaseName + ".webm";
  mp4Source.src = fileBaseName + ".mp4";

  viewerCard.style.display = "block";
  videoEl.load();
  viewerCard.scrollIntoView({ behavior: "smooth", block: "center" });
  videoEl.play().catch(() => {
    // Autoplay may require clicking play in some browsers
  });
}
