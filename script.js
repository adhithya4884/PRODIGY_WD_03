// DOM Elements
const statusDisplay = document.getElementById('status');
const gameBoard = document.getElementById('gameBoard');
const restartButton = document.getElementById('restartButton');
const vsPlayerBtn = document.getElementById('vsPlayerBtn');
const vsAiBtn = document.getElementById('vsAiBtn');
const gameModeSelection = document.getElementById('gameModeSelection');
const resultModal = document.getElementById('resultModal');
const resultMessage = document.getElementById('resultMessage');
const playAgainButton = document.getElementById('playAgainButton');

// Game State Variables
let gameActive = false;
let currentPlayer = "X";
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameMode = null; // 'pvp' or 'pva'

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Messages
const winningMessage = () => `Player ${currentPlayer} has won!`;
const drawMessage = () => `Game ended in a draw!`;
const currentPlayerTurn = () => `It's ${currentPlayer}'s turn`;

// --- GAME LOGIC ---

function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.innerHTML = `<span class="${currentPlayer === 'X' ? 'x-symbol' : 'o-symbol'}">${currentPlayer}</span>`;
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusDisplay.innerHTML = currentPlayerTurn();

    // If it's AI's turn
    if (gameMode === 'pva' && currentPlayer === 'O' && gameActive) {
        // Add a small delay for AI move to feel more natural
        setTimeout(handleAIMove, 700);
    }
}

function handleResultValidation() {
    let roundWon = false;
    let winningLine = [];
    for (let i = 0; i <= 7; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            winningLine = winCondition;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.innerHTML = winningMessage();
        gameActive = false;
        highlightWinningCells(winningLine);
        showResultModal(winningMessage());
        return;
    }

    let roundDraw = !gameState.includes("");
    if (roundDraw) {
        statusDisplay.innerHTML = drawMessage();
        gameActive = false;
        showResultModal(drawMessage());
        return;
    }

    handlePlayerChange();
}

function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-cell-index'));

    if (gameState[clickedCellIndex] !== "" || !gameActive || (gameMode === 'pva' && currentPlayer === 'O')) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
}

function handleRestartGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    statusDisplay.innerHTML = currentPlayerTurn();
    document.querySelectorAll('.cell').forEach(cell => {
        cell.innerHTML = "";
        cell.classList.remove('win');
    });
    hideResultModal();
}

function setupGameBoard() {
    gameBoard.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell', 'w-full', 'h-full', 'bg-indigo-950', 'rounded-lg', 'flex', 'items-center', 'justify-center', 'text-5xl', 'md:text-6xl', 'font-bold', 'cursor-pointer');
        cell.setAttribute('data-cell-index', i);
        cell.addEventListener('click', handleCellClick);
        gameBoard.appendChild(cell);
    }
}

function startGame(mode) {
    gameMode = mode;
    gameModeSelection.classList.add('hidden');
    gameBoard.classList.remove('hidden');
    restartButton.classList.remove('hidden');
    setupGameBoard();
    handleRestartGame();
}

// --- AI LOGIC ---

function handleAIMove() {
    // Disable board during AI's turn
    gameBoard.style.pointerEvents = 'none';

    let bestMove = findBestMove();

    if (bestMove !== -1) {
        const cellToPlay = document.querySelector(`[data-cell-index='${bestMove}']`);
        handleCellPlayed(cellToPlay, bestMove);
        handleResultValidation();
    }
    
    // Re-enable board after AI's turn
    gameBoard.style.pointerEvents = 'auto';
}

function findBestMove() {
    // 1. Check if AI can win in the next move
    for (let i = 0; i < 9; i++) {
        if (gameState[i] === '') {
            gameState[i] = 'O';
            if (checkWinner('O')) {
                gameState[i] = ''; // Reset the board state
                return i;
            }
            gameState[i] = '';
        }
    }

    // 2. Check if player can win in the next move and block them
    for (let i = 0; i < 9; i++) {
        if (gameState[i] === '') {
            gameState[i] = 'X';
            if (checkWinner('X')) {
                gameState[i] = ''; // Reset the board state
                return i;
            }
            gameState[i] = '';
        }
    }

    // 3. Simple heuristic: take center if available
    if (gameState[4] === '') {
        return 4;
    }

    // 4. Take a random available corner
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(index => gameState[index] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // 5. Take any random available cell
    const availableCells = [];
    for (let i = 0; i < 9; i++) {
        if (gameState[i] === '') {
            availableCells.push(i);
        }
    }
    if (availableCells.length > 0) {
        return availableCells[Math.floor(Math.random() * availableCells.length)];
    }
    
    return -1; // Should not happen in a normal game
}

function checkWinner(player) {
     for (const condition of winningConditions) {
        if (condition.every(index => gameState[index] === player)) {
            return true;
        }
    }
    return false;
}

// --- UI HELPER FUNCTIONS ---

function highlightWinningCells(winningLine) {
    winningLine.forEach(index => {
        document.querySelector(`[data-cell-index='${index}']`).classList.add('win');
    });
}

function showResultModal(message) {
    resultMessage.textContent = message;
    resultModal.classList.remove('hidden');
}

function hideResultModal() {
    resultModal.classList.add('hidden');
}

function returnToMenu() {
    hideResultModal();
    gameBoard.classList.add('hidden');
    restartButton.classList.add('hidden');
    gameModeSelection.classList.remove('hidden');
    statusDisplay.innerHTML = '';
    gameMode = null;
}


// Event Listeners
vsPlayerBtn.addEventListener('click', () => startGame('pvp'));
vsAiBtn.addEventListener('click', () => startGame('pva'));
restartButton.addEventListener('click', handleRestartGame);
playAgainButton.addEventListener('click', () => {
     // We return to menu instead of just restarting to allow mode change
    returnToMenu();
});
