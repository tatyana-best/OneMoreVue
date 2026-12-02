<script>
import {
    createGame,
    gravityMs,
    hardDrop,
    move,
    renderBoard,
    rotate,
    shapeGrid,
    softDrop,
    tick,
    togglePause,
} from '../tetrisEngine.js'

export default {
    data() {
        return {
            game: createGame(),
            timer: null,
        }
    },
    computed: {
        boardCells() {
            return renderBoard(this.game)
        },
        previewCells() {
            return shapeGrid(this.game.next)
        },
        statusLabel() {
            if (this.game.gameOver) return 'Game over'
            if (this.game.paused) return 'Paused'
            return 'Playing'
        },
    },
    mounted() {
        window.addEventListener('keydown', this.onKey)
        this.schedule()
        this.$nextTick(() => {
            if (this.$el && this.$el.scrollIntoView) {
                this.$el.scrollIntoView({ block: 'start' })
            }
        })
    },
    beforeUnmount() {
        window.removeEventListener('keydown', this.onKey)
        this.clearTimer()
    },
    methods: {
        cellClass(cell) {
            if (!cell) return 'empty'
            if (String(cell).startsWith('ghost-')) return 'ghost ' + cell
            return 'filled filled-' + cell
        },
        clearTimer() {
            if (this.timer != null) {
                clearInterval(this.timer)
                this.timer = null
            }
        },
        schedule() {
            this.clearTimer()
            if (this.game.gameOver || this.game.paused) return
            const ms = gravityMs(this.game.level)
            this.timer = setInterval(() => {
                const level = this.game.level
                tick(this.game)
                if (this.game.gameOver || this.game.paused) {
                    this.clearTimer()
                    return
                }
                if (this.game.level !== level) this.schedule()
            }, ms)
        },
        run(action) {
            const level = this.game.level
            action()
            if (this.game.gameOver || this.game.paused) {
                this.clearTimer()
                return
            }
            if (this.timer == null || this.game.level !== level) this.schedule()
        },
        onLeft() {
            this.run(() => move(this.game, -1))
        },
        onRight() {
            this.run(() => move(this.game, 1))
        },
        onRotate() {
            this.run(() => rotate(this.game, 1))
        },
        onRotateCCW() {
            this.run(() => rotate(this.game, -1))
        },
        onSoft() {
            this.run(() => softDrop(this.game))
        },
        onHard() {
            this.run(() => hardDrop(this.game))
        },
        onPause() {
            this.run(() => togglePause(this.game))
        },
        onRestart() {
            this.game = createGame()
            this.schedule()
        },
        onKey(event) {
            const tag = event.target && event.target.tagName
            if (tag === 'INPUT' || tag === 'TEXTAREA' || (event.target && event.target.isContentEditable)) return
            const once = ['ArrowUp', 'KeyX', 'KeyZ', 'Space', 'KeyP', 'Escape']
            if (event.repeat && once.includes(event.code)) return
            switch (event.code) {
                case 'ArrowLeft':
                    event.preventDefault()
                    this.onLeft()
                    break
                case 'ArrowRight':
                    event.preventDefault()
                    this.onRight()
                    break
                case 'ArrowDown':
                    event.preventDefault()
                    this.onSoft()
                    break
                case 'ArrowUp':
                case 'KeyX':
                    event.preventDefault()
                    this.onRotate()
                    break
                case 'KeyZ':
                    event.preventDefault()
                    this.onRotateCCW()
                    break
                case 'Space':
                    event.preventDefault()
                    this.onHard()
                    break
                case 'KeyP':
                case 'Escape':
                    event.preventDefault()
                    this.onPause()
                    break
                default:
                    break
            }
        },
    },
}
</script>

<template>
    <section class="tetris" aria-label="Tetris">
        <h2 class="tetris-title">Tetris</h2>
        <div class="tetris-layout">
            <div class="board-wrap">
                <div class="board" data-testid="board" role="grid" aria-label="Playfield">
                    <template v-for="(row, y) in boardCells" :key="y">
                        <span
                            v-for="(cell, x) in row"
                            :key="y + '-' + x"
                            class="cell"
                            :class="cellClass(cell)"
                            :data-cell="cell || 'empty'"
                        />
                    </template>
                </div>
                <div v-if="game.paused || game.gameOver" class="overlay" data-testid="overlay">
                    <p>{{ game.gameOver ? 'Game over' : 'Paused' }}</p>
                    <button v-if="game.gameOver" type="button" data-testid="overlay-restart" @click="onRestart">Restart</button>
                    <button v-else type="button" data-testid="overlay-resume" @click="onPause">Resume</button>
                </div>
            </div>
            <aside class="panel">
                <p data-testid="score">Score: {{ game.score }}</p>
                <p data-testid="lines">Lines: {{ game.lines }}</p>
                <p data-testid="level">Level: {{ game.level }}</p>
                <p data-testid="status">{{ statusLabel }}</p>
                <p class="next-label">Next</p>
                <div class="preview" data-testid="preview" aria-label="Next piece">
                    <template v-for="(row, y) in previewCells" :key="'p' + y">
                        <span
                            v-for="(cell, x) in row"
                            :key="'p' + y + '-' + x"
                            class="mini"
                            :class="cellClass(cell)"
                        />
                    </template>
                </div>
            </aside>
        </div>
        <div class="controls">
            <button type="button" data-testid="left" @click="onLeft">Left</button>
            <button type="button" data-testid="right" @click="onRight">Right</button>
            <button type="button" data-testid="rotate" @click="onRotate">Rotate</button>
            <button type="button" data-testid="rotate-ccw" @click="onRotateCCW">Rotate CCW</button>
            <button type="button" data-testid="soft" @click="onSoft">Soft drop</button>
            <button type="button" data-testid="hard" @click="onHard">Hard drop</button>
            <button type="button" data-testid="pause" @click="onPause">{{ game.paused ? 'Resume' : 'Pause' }}</button>
            <button type="button" data-testid="restart" @click="onRestart">Restart</button>
        </div>
        <p class="help">
            Arrows move. Up or X rotates clockwise, Z rotates the other way.
            Down is soft drop, Space is hard drop, P pauses.
        </p>
    </section>
</template>

<style scoped>
.tetris {
    margin-top: 1rem;
    color: var(--color-text);
    max-width: 520px;
}

.tetris-title {
    display: block;
    width: fit-content;
    max-width: 100%;
    margin: 0 0 0.9rem;
    font-size: clamp(2rem, 10vw, 3.5rem);
    font-weight: 800;
    letter-spacing: 0.14em;
    line-height: 1;
    text-transform: uppercase;
    color: hsl(160, 100%, 24%);
    padding-bottom: 0.4rem;
    background-image: linear-gradient(
        90deg,
        #3ec6c6 0%,
        #5b8def 18%,
        #a06cd5 36%,
        #e15b64 54%,
        #ef8a3a 72%,
        #e6b34d 86%,
        #5cbf6a 100%
    );
    background-repeat: no-repeat;
    background-size: 100% 5px;
    background-position: left bottom;
}

@media (prefers-color-scheme: dark) {
    .tetris-title {
        color: hsl(160, 75%, 62%);
        text-shadow: 0 0 18px hsla(160, 100%, 37%, 0.35);
    }
}

@media (max-width: 380px) {
    .tetris-title {
        letter-spacing: 0.08em;
        font-size: clamp(1.75rem, 12vw, 2.4rem);
    }
}

.tetris-layout {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-start;
}

.board-wrap {
    position: relative;
}

.board {
    display: grid;
    grid-template-columns: repeat(10, 22px);
    grid-template-rows: repeat(20, 22px);
    gap: 1px;
    padding: 6px;
    background: #1c1c1c;
    border: 2px solid hsla(160, 100%, 37%, 1);
    border-radius: 6px;
    user-select: none;
}

.cell,
.mini {
    border-radius: 2px;
    background: #2a2a2a;
}

.cell {
    width: 22px;
    height: 22px;
}

.panel {
    min-width: 120px;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.tetris p {
    color: var(--color-text);
}

.panel p {
    margin: 0;
}

.next-label {
    margin-top: 0.4rem;
}

.preview {
    display: grid;
    grid-template-columns: repeat(4, 14px);
    grid-template-rows: repeat(4, 14px);
    gap: 1px;
    padding: 4px;
    background: #1c1c1c;
    border-radius: 4px;
    width: max-content;
}

.mini {
    width: 14px;
    height: 14px;
}

.filled-I,
.ghost-I { --piece: #3ec6c6; }
.filled-O,
.ghost-O { --piece: #e6b34d; }
.filled-T,
.ghost-T { --piece: #a06cd5; }
.filled-S,
.ghost-S { --piece: #5cbf6a; }
.filled-Z,
.ghost-Z { --piece: #e15b64; }
.filled-J,
.ghost-J { --piece: #5b8def; }
.filled-L,
.ghost-L { --piece: #ef8a3a; }

.filled {
    background: var(--piece);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}

.ghost {
    background: transparent;
    box-shadow: inset 0 0 0 2px var(--piece);
}

.overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    background: rgba(0, 0, 0, 0.55);
    color: #fff;
    border-radius: 6px;
}

.overlay p {
    margin: 0;
    font-size: 1.25rem;
    color: #fff;
}

.controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.9rem;
}

.controls button,
.overlay button {
    font: inherit;
    color: var(--color-text);
    background: var(--color-background-soft);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    padding: 0.4rem 0.7rem;
    cursor: pointer;
}

.overlay button {
    color: #1c1c1c;
    background: #fff;
}

.controls button:hover,
.overlay button:hover {
    border-color: hsla(160, 100%, 37%, 1);
}

.help {
    margin-top: 0.75rem;
    max-width: 36rem;
    color: var(--color-text);
    font-size: 0.92rem;
}
</style>
