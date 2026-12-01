// Original tetromino rules for the fourteenth page. No external game assets.

export const COLS = 10
export const ROWS = 20
export const TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']

// Four rotation states per piece, each as cells inside a 4×4 box.
const SHAPES = {
    I: [
        [[0, 1], [1, 1], [2, 1], [3, 1]],
        [[2, 0], [2, 1], [2, 2], [2, 3]],
        [[0, 2], [1, 2], [2, 2], [3, 2]],
        [[1, 0], [1, 1], [1, 2], [1, 3]],
    ],
    O: [
        [[1, 0], [2, 0], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [2, 1]],
    ],
    T: [
        [[1, 0], [0, 1], [1, 1], [2, 1]],
        [[1, 0], [1, 1], [2, 1], [1, 2]],
        [[0, 1], [1, 1], [2, 1], [1, 2]],
        [[1, 0], [0, 1], [1, 1], [1, 2]],
    ],
    S: [
        [[1, 0], [2, 0], [0, 1], [1, 1]],
        [[1, 0], [1, 1], [2, 1], [2, 2]],
        [[1, 1], [2, 1], [0, 2], [1, 2]],
        [[0, 0], [0, 1], [1, 1], [1, 2]],
    ],
    Z: [
        [[0, 0], [1, 0], [1, 1], [2, 1]],
        [[2, 0], [1, 1], [2, 1], [1, 2]],
        [[0, 1], [1, 1], [1, 2], [2, 2]],
        [[1, 0], [0, 1], [1, 1], [0, 2]],
    ],
    J: [
        [[0, 0], [0, 1], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [1, 2]],
        [[0, 1], [1, 1], [2, 1], [2, 2]],
        [[1, 0], [1, 1], [0, 2], [1, 2]],
    ],
    L: [
        [[2, 0], [0, 1], [1, 1], [2, 1]],
        [[1, 0], [1, 1], [1, 2], [2, 2]],
        [[0, 1], [1, 1], [2, 1], [0, 2]],
        [[0, 0], [1, 0], [1, 1], [1, 2]],
    ],
}

const KICKS = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [-2, 0],
    [2, 0],
    [-1, -1],
    [1, -1],
]

const LINE_POINTS = [0, 100, 300, 500, 800]

export function gravityMs(level) {
    return Math.max(80, 800 - (level - 1) * 70)
}

export function cellsOf(piece) {
    return SHAPES[piece.type][piece.rotation].map(([x, y]) => [piece.x + x, piece.y + y])
}

function emptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null))
}

function shuffled(list) {
    const bag = list.slice()
    for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const tmp = bag[i]
        bag[i] = bag[j]
        bag[j] = tmp
    }
    return bag
}

function pull(state) {
    if (state.preset && state.preset.length > 0) return state.preset.shift()
    if (state.bag.length === 0) state.bag = shuffled(TYPES)
    return state.bag.shift()
}

function bump(state) {
    state.revision++
}

function collides(state, piece) {
    for (const [x, y] of cellsOf(piece)) {
        if (x < 0 || x >= COLS || y >= ROWS) return true
        if (y >= 0 && state.board[y][x]) return true
    }
    return false
}

function canPlay(state) {
    return Boolean(state.piece) && !state.gameOver && !state.paused
}

function clearLines(state) {
    const kept = []
    let cleared = 0
    for (let y = 0; y < ROWS; y++) {
        const row = state.board[y]
        if (row.every((cell) => cell)) cleared++
        else kept.push(row)
    }
    while (kept.length < ROWS) kept.unshift(Array(COLS).fill(null))
    if (cleared > 0) state.board = kept
    return cleared
}

function spawn(state) {
    const type = state.next || pull(state)
    state.next = pull(state)
    const piece = { type, rotation: 0, x: 3, y: 0 }
    state.piece = piece
    if (collides(state, piece)) state.gameOver = true
    bump(state)
}

function lock(state) {
    const piece = state.piece
    if (!piece) return
    for (const [x, y] of cellsOf(piece)) {
        if (y < 0) {
            state.gameOver = true
            continue
        }
        state.board[y][x] = piece.type
    }
    const cleared = clearLines(state)
    if (cleared > 0) {
        state.score += LINE_POINTS[cleared] * state.level
        state.lines += cleared
        state.level = Math.floor(state.lines / 10) + 1
    }
    if (state.gameOver) {
        state.piece = null
        bump(state)
        return
    }
    spawn(state)
}

function tryMove(state, dx, dy) {
    const next = { ...state.piece, x: state.piece.x + dx, y: state.piece.y + dy }
    if (collides(state, next)) return false
    state.piece = next
    return true
}

export function createGame(queue) {
    const state = {
        board: emptyBoard(),
        bag: [],
        preset: Array.isArray(queue) ? queue.slice() : null,
        piece: null,
        next: null,
        score: 0,
        lines: 0,
        level: 1,
        paused: false,
        gameOver: false,
        revision: 0,
    }
    spawn(state)
    return state
}

export function move(state, dx) {
    if (!canPlay(state)) return false
    if (!tryMove(state, dx, 0)) return false
    bump(state)
    return true
}

export function rotate(state, dir) {
    if (!canPlay(state)) return false
    const rotation = (state.piece.rotation + dir + 4) % 4
    for (const [kx, ky] of KICKS) {
        const next = {
            type: state.piece.type,
            rotation,
            x: state.piece.x + kx,
            y: state.piece.y + ky,
        }
        if (!collides(state, next)) {
            state.piece = next
            bump(state)
            return true
        }
    }
    return false
}

export function softDrop(state) {
    if (!canPlay(state)) return false
    if (tryMove(state, 0, 1)) {
        state.score += 1
        bump(state)
        return true
    }
    lock(state)
    return false
}

export function hardDrop(state) {
    if (!canPlay(state)) return
    let distance = 0
    while (tryMove(state, 0, 1)) distance++
    state.score += distance * 2
    lock(state)
}

export function tick(state) {
    if (!canPlay(state)) return
    if (!tryMove(state, 0, 1)) lock(state)
    else bump(state)
}

export function togglePause(state) {
    if (state.gameOver) return
    state.paused = !state.paused
    bump(state)
}

function dropY(state) {
    let y = state.piece.y
    while (!collides(state, { ...state.piece, y: y + 1 })) y++
    return y
}

export function renderBoard(state) {
    void state.revision
    const grid = state.board.map((row) => row.slice())
    if (!state.piece) return grid
    if (!state.gameOver) {
        const ghostY = dropY(state)
        if (ghostY !== state.piece.y) {
            const ghost = { ...state.piece, y: ghostY }
            for (const [x, y] of cellsOf(ghost)) {
                if (y >= 0 && y < ROWS && x >= 0 && x < COLS && !grid[y][x]) {
                    grid[y][x] = 'ghost-' + state.piece.type
                }
            }
        }
    }
    for (const [x, y] of cellsOf(state.piece)) {
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS) grid[y][x] = state.piece.type
    }
    return grid
}

export function shapeGrid(type) {
    const grid = Array.from({ length: 4 }, () => Array(4).fill(null))
    if (!type || !SHAPES[type]) return grid
    for (const [x, y] of SHAPES[type][0]) grid[y][x] = type
    return grid
}

export function shapesOf(type) {
    return SHAPES[type]
}
