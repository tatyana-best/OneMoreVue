<script>
    const DIRS = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        w: [0, -1],
        W: [0, -1],
        s: [0, 1],
        S: [0, 1],
        a: [-1, 0],
        A: [-1, 0],
        d: [1, 0],
        D: [1, 0],
    }

    export default {
        data() {
            return {
                cols: 16,
                rows: 16,
                cell: 22,
                snake: [],
                food: { x: 8, y: 8 },
                dir: { x: 1, y: 0 },
                queue: [],
                score: 0,
                best: 0,
                running: false,
                over: false,
                won: false,
                tickMs: 150,
                timer: null,
            }
        },
        created() {
            this.resetState()
        },
        mounted() {
            window.addEventListener('keydown', this.onKey)
        },
        beforeUnmount() {
            this.stop()
            window.removeEventListener('keydown', this.onKey)
        },
        methods: {
            resetState() {
                const y = Math.floor(this.rows / 2)
                this.snake = [
                    { x: 3, y },
                    { x: 2, y },
                    { x: 1, y },
                ]
                this.dir = { x: 1, y: 0 }
                this.queue = []
                this.score = 0
                this.over = false
                this.won = false
                this.placeFood(this.snake)
            },
            placeFood(snake) {
                const used = new Set(snake.map((seg) => seg.x + ':' + seg.y))
                const free = []
                for (let y = 0; y < this.rows; y++) {
                    for (let x = 0; x < this.cols; x++) {
                        if (!used.has(x + ':' + y)) free.push({ x, y })
                    }
                }
                if (free.length === 0) {
                    this.finish(true)
                    return
                }
                this.food = free[Math.floor(Math.random() * free.length)]
            },
            cellStyle(point) {
                const pad = 1
                const size = this.cell - pad * 2
                return {
                    width: size + 'px',
                    height: size + 'px',
                    left: point.x * this.cell + pad + 'px',
                    top: point.y * this.cell + pad + 'px',
                }
            },
            start() {
                if (this.running) return
                if (this.over) this.resetState()
                this.running = true
                this.timer = setInterval(() => this.tick(), this.tickMs)
            },
            stop() {
                this.running = false
                if (this.timer) {
                    clearInterval(this.timer)
                    this.timer = null
                }
            },
            restart() {
                this.stop()
                this.resetState()
                this.start()
            },
            finish(won) {
                this.won = !!won
                this.over = true
                if (this.score > this.best) this.best = this.score
                this.stop()
            },
            queueDir(x, y) {
                const last = this.queue.length
                    ? this.queue[this.queue.length - 1]
                    : this.dir
                if (last.x === x && last.y === y) return
                if (last.x === -x && last.y === -y) return
                if (this.queue.length >= 2) return
                this.queue.push({ x, y })
            },
            turn(x, y) {
                if (this.over) return
                if (!this.running) this.start()
                this.queueDir(x, y)
            },
            onKey(event) {
                const step = DIRS[event.key]
                if (!step) return
                const tag = event.target && event.target.tagName
                if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
                event.preventDefault()
                this.turn(step[0], step[1])
            },
            tick() {
                if (!this.running || this.over) return
                if (this.queue.length) this.dir = this.queue.shift()
                const head = this.snake[0]
                const nx = head.x + this.dir.x
                const ny = head.y + this.dir.y
                if (nx < 0 || ny < 0 || nx >= this.cols || ny >= this.rows) {
                    this.finish(false)
                    return
                }
                const willEat = nx === this.food.x && ny === this.food.y
                const body = willEat ? this.snake : this.snake.slice(0, -1)
                if (body.some((seg) => seg.x === nx && seg.y === ny)) {
                    this.finish(false)
                    return
                }
                const next = [{ x: nx, y: ny }, ...this.snake]
                if (willEat) {
                    this.score += 1
                    this.snake = next
                    this.placeFood(next)
                } else {
                    next.pop()
                    this.snake = next
                }
            },
        },
    }
</script>

<template>
    <section class="snake-page" aria-label="Змейка">
        <h1 class="game-title">Змейка</h1>
        <p class="score-line">
            Счёт: <strong class="score">{{ score }}</strong>
            <span class="best">Рекорд: {{ best }}</span>
        </p>
        <p v-if="over" class="status">{{ won ? 'Поле заполнено' : 'Игра окончена' }}</p>
        <p v-else-if="!running" class="status">Нажмите «Старт» или стрелку</p>
        <div
            class="board-frame"
            :style="{ '--board-size': cols * cell + 'px', aspectRatio: cols + ' / ' + rows }"
        >
            <div
                class="board"
                :style="{ width: cols * cell + 'px', height: rows * cell + 'px' }"
                :data-cols="cols"
                :data-rows="rows"
                :data-dir-x="dir.x"
                :data-dir-y="dir.y"
                :data-running="running ? '1' : '0'"
                :data-over="over ? '1' : '0'"
            >
                <div
                    v-for="(seg, index) in snake"
                    :key="index"
                    class="seg"
                    :class="{ head: index === 0 }"
                    :style="cellStyle(seg)"
                    :data-x="seg.x"
                    :data-y="seg.y"
                ></div>
                <div
                    class="food"
                    :style="cellStyle(food)"
                    :data-x="food.x"
                    :data-y="food.y"
                ></div>
            </div>
        </div>
        <div class="actions">
            <button v-if="!running" type="button" class="start" @click="start">
                {{ over ? 'Заново' : 'Старт' }}
            </button>
            <button v-else type="button" class="restart" @click="restart">Заново</button>
        </div>
        <p class="hint">Управление: стрелки или WASD</p>
        <div class="pad">
            <button type="button" class="pad-up" aria-label="Вверх" @click="turn(0, -1)">↑</button>
            <button type="button" class="pad-left" aria-label="Влево" @click="turn(-1, 0)">←</button>
            <button type="button" class="pad-down" aria-label="Вниз" @click="turn(0, 1)">↓</button>
            <button type="button" class="pad-right" aria-label="Вправо" @click="turn(1, 0)">→</button>
        </div>
    </section>
</template>

<style>
    @import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@700&display=swap');
</style>

<style scoped>
    .snake-page {
        --snake: hsla(160, 100%, 37%, 1);
        --snake-head: hsl(160, 100%, 26%);
        --food: #9b2335;
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
        margin-top: 12px;
        max-width: 100%;
        text-align: center;
    }

    .game-title {
        margin: 0 0 16px;
        padding: 0 8px;
        max-width: 100%;
        font-family: "Unbounded", "Noto Sans Display", Inter, "Segoe UI", sans-serif;
        font-size: clamp(2.75rem, 10vw, 4.5rem);
        font-weight: 700;
        line-height: 1.05;
        letter-spacing: 0.03em;
        color: var(--snake-head);
        text-shadow: 0 1px 0 hsla(160, 100%, 100%, 0.35);
    }

    .game-title::after {
        content: "";
        display: block;
        width: min(9rem, 42vw);
        height: 3px;
        margin: 12px auto 0;
        border-radius: 999px;
        background: linear-gradient(90deg, transparent, var(--snake), transparent);
    }

    .score-line {
        margin: 8px 0;
    }

    .score {
        color: var(--snake);
        font-size: 1.25rem;
    }

    .best {
        margin-left: 16px;
        color: var(--color-text);
    }

    .board-frame {
        width: min(var(--board-size), 100%);
        min-width: 0;
        max-width: 100%;
        container-type: inline-size;
        overflow: hidden;
    }

    .board {
        position: relative;
        border: 1px solid var(--snake);
        background-color: var(--color-background-soft);
        background-image:
            linear-gradient(to right, var(--color-border) 1px, transparent 1px),
            linear-gradient(to bottom, var(--color-border) 1px, transparent 1px);
        background-size: 22px 22px;
        border-radius: 4px;
        transform: scale(calc(100cqw / var(--board-size)));
        transform-origin: top left;
    }

    .seg,
    .food {
        position: absolute;
        border-radius: 4px;
    }

    .seg {
        background: var(--snake);
    }

    .seg.head {
        background: var(--snake-head);
    }

    .food {
        background: var(--food);
        border-radius: 50%;
    }

    .status {
        margin: 0 0 8px;
        font-size: 1.05rem;
    }

    .actions {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-top: 12px;
    }

    button {
        cursor: pointer;
        font: inherit;
        color: var(--color-text);
        background: var(--color-background);
        border: 1px solid var(--snake);
        border-radius: 4px;
        padding: 4px 12px;
    }

    button:hover {
        background: hsla(160, 100%, 37%, 0.2);
    }

    .hint {
        margin-top: 8px;
        color: var(--color-text);
    }

    .pad {
        display: grid;
        grid-template-columns: repeat(3, 40px);
        grid-template-areas:
            ". up ."
            "left down right";
        gap: 4px;
        margin-top: 8px;
        width: max-content;
    }

    .pad-up { grid-area: up; }
    .pad-left { grid-area: left; }
    .pad-down { grid-area: down; }
    .pad-right { grid-area: right; }

    .pad button {
        width: 40px;
        height: 36px;
        padding: 0;
    }

    @media (prefers-color-scheme: dark) {
        .snake-page {
            --snake-head: hsl(160, 80%, 62%);
            --food: #ff8a8a;
        }

        .game-title {
            text-shadow: 0 0 22px hsla(160, 100%, 48%, 0.35);
        }
    }
</style>
