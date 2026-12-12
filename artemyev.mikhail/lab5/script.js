const boardElement = document.querySelector('#board');
const statusElement = document.querySelector('#status');
const promotionDialog = document.querySelector('#promotion');
const newGameButton = document.querySelector('#new-game');
const pieceSymbols = { king: '♚', queen: '♛', rook: '♜', bishop: '♝', knight: '♞', pawn: '♟' };
const pieceNames = { king: 'король', queen: 'ферзь', rook: 'ладья', bishop: 'слон', knight: 'конь', pawn: 'пешка' };
const files = 'abcdefgh';
const keys = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

let position = createPosition();
let gameStatus = positionStatus(position);
let selected = null;
let selectedMoves = [];
let lastMove = null;
let promotionMoves = [];

const squares = [];
for (let square = 0; square < 64; square++) {
  const button = document.createElement('button');
  const piece = document.createElement('span');
  const rank = rankOf(square);
  const file = fileOf(square);

  button.type = 'button';
  button.className = 'square';
  button.classList.toggle('dark', (rank + file) % 2 === 1);
  button.tabIndex = square === 56 ? 0 : -1;
  if (file === 0) {
    button.dataset.rank = 8 - rank;
  }
  if (rank === 7) {
    button.dataset.file = files[file];
  }

  piece.className = 'piece';
  piece.setAttribute('aria-hidden', 'true');
  button.append(piece);
  button.addEventListener('click', () => selectSquare(square));
  button.addEventListener('focus', () => {
    boardElement.querySelector('[tabindex="0"]').tabIndex = -1;
    button.tabIndex = 0;
  });
  button.addEventListener('keydown', event => navigateBoard(event, square));

  squares.push(button);
  boardElement.append(button);
}

function navigateBoard(event, square) {
  const direction = keys[event.key];
  if (direction) {
    event.preventDefault();
    const next = offset(square, ...direction);
    if (next !== -1) {
      squares[next].focus();
    }
  } else if (event.key === 'Escape') {
    clearSelection();
    renderBoard();
  }
}

function clearSelection() {
  selected = null;
  selectedMoves = [];
}

function selectSquare(square) {
  if (gameStatus === 'checkmate' || gameStatus === 'stalemate' || promotionDialog.open) {
    return;
  }

  const moves = selectedMoves.filter(move => move.to === square);
  if (moves.length > 0) {
    if (moves[0].promotion) {
      promotionMoves = moves;
      promotionDialog.returnValue = '';
      promotionDialog.showModal();
    } else {
      playMove(moves[0]);
    }
    return;
  }

  if (square !== selected && position.board[square]?.color === position.turn) {
    selected = square;
    selectedMoves = legalMoves(position, square);
  } else {
    clearSelection();
  }
  renderBoard();
}

function playMove(move) {
  position = applyMove(position, move);
  gameStatus = positionStatus(position);
  lastMove = move;
  clearSelection();
  renderBoard();
}

function renderBoard() {
  const checkedKing = gameStatus === 'check' || gameStatus === 'checkmate'
    ? kingSquare(position.board, position.turn)
    : -1;
  const targets = new Map(selectedMoves.map(move => [move.to, move]));

  for (let square = 0; square < 64; square++) {
    const button = squares[square];
    const piece = position.board[square];
    const glyph = button.firstElementChild;
    const move = targets.get(square);
    const coordinate = files[fileOf(square)] + (8 - rankOf(square));
    let description = coordinate + ' — пустая клетка';
    if (piece) {
      const color = piece.color === 'white' ? 'белые' : 'чёрные';
      description = coordinate + ' — ' + pieceNames[piece.type] + ' (' + color + ')';
    }
    if (move) {
      description += ', доступный ход';
    }

    glyph.className = piece ? 'piece ' + piece.color : 'piece';
    glyph.textContent = piece ? pieceSymbols[piece.type] + '\uFE0E' : '';
    button.setAttribute('aria-label', description);
    button.setAttribute('aria-pressed', String(square === selected));
    button.classList.toggle('legal', Boolean(move));
    button.classList.toggle('capture', Boolean(move && (piece || move.enPassantCapture !== undefined)));
    button.classList.toggle('last-move', square === lastMove?.from || square === lastMove?.to);
    button.classList.toggle('in-check', square === checkedKing);
  }

  const turn = position.turn === 'white' ? 'Ход белых.' : 'Ход чёрных.';
  const winner = position.turn === 'white' ? 'Победили чёрные.' : 'Победили белые.';
  const messages = {
    playing: turn,
    check: turn + ' Шах.',
    checkmate: 'Мат. ' + winner,
    stalemate: 'Пат. Ничья.'
  };
  if (statusElement.textContent !== messages[gameStatus]) {
    statusElement.textContent = messages[gameStatus];
  }
}

promotionDialog.addEventListener('close', () => {
  const move = promotionMoves.find(candidate => candidate.promotion === promotionDialog.returnValue);
  promotionMoves = [];
  if (move) {
    playMove(move);
  }
});

newGameButton.addEventListener('click', () => {
  position = createPosition();
  gameStatus = positionStatus(position);
  lastMove = null;
  clearSelection();
  renderBoard();
});

renderBoard();
