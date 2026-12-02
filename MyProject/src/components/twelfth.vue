<script>
export default {
    data() {
        return {
            board: Array(9).fill(null),
            xIsNext: true,
        }
    },
    computed: {
        winner() {
            return this.findWinner(this.board)
        },
        isDraw() {
            return !this.winner && this.board.every((cell) => cell)
        },
        status() {
            if (this.winner) {
                return 'Победитель: ' + this.winner.mark
            }
            if (this.isDraw) {
                return 'Ничья'
            }
            return 'Ход: ' + (this.xIsNext ? 'X' : 'O')
        },
    },
    methods: {
        findWinner(board) {
            const lines = [
                [0, 1, 2],
                [3, 4, 5],
                [6, 7, 8],
                [0, 3, 6],
                [1, 4, 7],
                [2, 5, 8],
                [0, 4, 8],
                [2, 4, 6],
            ]
            for (const line of lines) {
                const [a, b, c] = line
                if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                    return { mark: board[a], line }
                }
            }
            return null
        },
        play(index) {
            if (this.winner || this.isDraw || this.board[index]) {
                return
            }
            this.board.splice(index, 1, this.xIsNext ? 'X' : 'O')
            this.xIsNext = !this.xIsNext
        },
        isWinningCell(index) {
            return this.winner ? this.winner.line.includes(index) : false
        },
        newGame() {
            this.board = Array(9).fill(null)
            this.xIsNext = true
        },
    },
}
</script>

<template>
    <div class="twelfth">
        <h1 class="game-title">Крестики-нолики</h1>
        <p class="status">{{ status }}</p>
        <div class="board">
            <button
                v-for="(cell, index) in board"
                :key="index"
                type="button"
                class="cell"
                :class="{ win: isWinningCell(index) }"
                @click="play(index)"
            >{{ cell }}</button>
        </div>
        <button type="button" class="new-game" @click="newGame">Новая игра</button>
    </div>
</template>

<style scoped>
.twelfth {
    margin-top: 1rem;
}

.game-title {
    margin: 0 0 0.85rem;
    font-family: "Playfair Display", Georgia, "Times New Roman", serif;
    font-size: 3.5rem;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: 0.02em;
    color: hsla(160, 100%, 37%, 1);
}

.status {
    margin: 0.5rem 0;
}

.board {
    display: grid;
    grid-template-columns: repeat(3, 80px);
    gap: 8px;
    margin: 12px 0;
}

.cell {
    width: 80px;
    height: 80px;
    font-size: 32px;
    cursor: pointer;
    border: 2px solid hsla(160, 100%, 37%, 1);
    border-radius: 6px;
    background: var(--color-background-soft);
    color: var(--color-heading);
}

.cell.win {
    background: hsla(160, 100%, 37%, 0.35);
}

.new-game {
    cursor: pointer;
    padding: 6px 12px;
}
</style>
