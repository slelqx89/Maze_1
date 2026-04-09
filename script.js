// script.js – Логіка гри Лабіринт
// Генерація лабіринту, рух гравця, обробка зіткнень, вихід та інтерактив

// ---------- Глобальні змінні та налаштування ----------
const canvas = document.getElementById('mazeCanvas');
const ctx = canvas.getContext('2d');

// Розміри лабіринту: 15x15 комірок
const MAZE_SIZE = 15;
const CELL_SIZE = canvas.width / MAZE_SIZE; // 600 / 15 = 40px

// Змінні лабіринту
let maze = [];        // 2D масив (0 - стіна, 1 - прохід)
let player = { x: 1, y: 1 };    // позиція гравця (координати сітки)
let exit = { x: MAZE_SIZE - 2, y: MAZE_SIZE - 2 }; // вихід (за замовчуванням правий нижній кут)
let gameActive = true;  // чи активна гра (після перемоги блокуємо рух)

// Додаткові ігрові змінні (для сумісності з іншими рівнями, але базовий функціонал вимагає лабіринт)
let steps = 0;
let gameWinFlag = false;

// Отримуємо елементи UI
const stepCounterSpan = document.getElementById('stepCounter');
const gameStatusMsg = document.getElementById('gameStatusMsg');

// ---------- 1. Функція генерації простого лабіринту 15x15 (0 – стіна, 1 – прохід) ----------
/**
 * Генерує лабіринт розміром MAZE_SIZE x MAZE_SIZE
 * Використовується алгоритм рекурсивного бектрекінгу для створення зв'язного лабіринту з проходами.
 * Спочатку заповнюємо все стінами (0), потім створюємо шляхи.
 * Повертає двовимірний масив: 0 = стіна, 1 = прохід.
 * @returns {Array<Array<number>>} згенерований лабіринт
 */
function generateMaze() {
    // Ініціалізуємо сітку: всі клітинки - стіни (0)
    const grid = Array(MAZE_SIZE).fill().map(() => Array(MAZE_SIZE).fill(0));
    
    // Робимо непарні координати стартовими для генерації (алгоритм бектрекінгу працює на непарних індексах)
    // Спочатку встановлюємо всі непарні/парні клітинки в 1? Ні, класичний алгоритм: задаємо стіни і проходи.
    // Спрощений варіант: використовуємо алгоритм DFS для створення ідеального лабіринту.
    // Для простоти і надійності застосуємо "Recursive Backtracker" з початковою точкою (1,1)
    
    // Заповнюємо всі клітинки стінами
    for (let i = 0; i < MAZE_SIZE; i++) {
        for (let j = 0; j < MAZE_SIZE; j++) {
            grid[i][j] = 0;
        }
    }
    
    // Робимо стартову клітинку проходом (1,1) зазвичай
    // Алгоритм: вибираємо непарні координати для клітинок лабіринту, стіни - парні
    // Але простіше: створимо "клітинки" через крок 2, а стіни між ними.
    // Реалізуємо генератор на основі випадкового DFS.
    
    // Спочатку встановимо всі непарні координати (1,3,5...) як "клітинки" які будуть проходами потенційно.
    // Але для надійності, робимо як стандартний генератор лабіринту з розміром (MAZE_SIZE непарне? 15 непарне добре)
    // Очистимо і заповнимо стінами (0)
    for (let i = 0; i < MAZE_SIZE; i++) {
        for (let j = 0; j < MAZE_SIZE; j++) {
            grid[i][j] = 0;
        }
    }
    
    // Встановлюємо проходи на непарних координатах (внутрішні кімнати)
    // краще використовувати стандартний алгоритм: стіни на парних, проходи на непарних
    // Для ініціалізації: робимо всі клітинки з непарними i та j проходами (1)
    for (let i = 0; i < MAZE_SIZE; i++) {
        for (let j = 0; j < MAZE_SIZE; j++) {
            if (i % 2 === 1 && j % 2 === 1) {
                grid[i][j] = 1;  // клітинки-кімнати
            }
        }
    }
    
    // Далі випадковим чином з'єднуємо клітинки (алгоритм рандомізованого Прима / DFS)
    // Використаємо рекурсивний бектрекінг зі стеком
    const stack = [];
    const startCell = { x: 1, y: 1 };
    grid[startCell.y][startCell.x] = 1;
    stack.push(startCell);
    
    // Напрямки: вгору, вниз, ліворуч, праворуч (крок 2)
    const dirs = [
        { dx: 0, dy: -2, wallX: 0, wallY: -1 }, // верх
        { dx: 0, dy: 2, wallX: 0, wallY: 1 },  // низ
        { dx: -2, dy: 0, wallX: -1, wallY: 0 }, // ліво
        { dx: 2, dy: 0, wallX: 1, wallY: 0 }    // право
    ];
    
    while (stack.length > 0) {
        const current = stack[stack.length - 1];
        // Знаходимо неперевірених сусідів
        const neighbors = [];
        for (const dir of dirs) {
            const nx = current.x + dir.dx;
            const ny = current.y + dir.dy;
            if (nx > 0 && nx < MAZE_SIZE - 1 && ny > 0 && ny < MAZE_SIZE - 1 && grid[ny][nx] === 0) {
                neighbors.push({ nx, ny, dir });
            }
        }
        
        if (neighbors.length > 0) {
            // Вибираємо випадкового сусіда
            const rand = Math.floor(Math.random() * neighbors.length);
            const { nx, ny, dir } = neighbors[rand];
            // Продовбуємо стіну між current і сусідом
            const wallX = current.x + dir.wallX;
            const wallY = current.y + dir.wallY;
            grid[wallY][wallX] = 1;   // стіна стає проходом
            grid[ny][nx] = 1;         // сусідня клітинка стає проходом
            stack.push({ x: nx, y: ny });
        } else {
            stack.pop();
        }
    }
    
    // Гарантуємо що вхід та вихід прохідні та встановлюємо стартову точку (1,1) і вихід (MAZE_SIZE-2, MAZE_SIZE-2)
    grid[1][1] = 1;
    grid[MAZE_SIZE-2][MAZE_SIZE-2] = 1;
    
    // Додатково переконуємось що немає ізольованих стін біля входу/виходу
    if (MAZE_SIZE-3 > 0) grid[MAZE_SIZE-3][MAZE_SIZE-2] = 1;
    if (MAZE_SIZE-2 > 0) grid[MAZE_SIZE-2][MAZE_SIZE-3] = 1;
    
    return grid;
}

// ---------- Функція скидання гри з новим лабіринтом ----------
/**
 * Скидає гру: генерує новий лабіринт, встановлює гравця на старт (1,1),
 * скидає лічильник кроків та активний стан.
 */
function resetGame() {
    maze = generateMaze();          // генеруємо свіжий лабіринт
    player = { x: 1, y: 1 };        // початкова позиція гравця (вхід)
    exit = { x: MAZE_SIZE - 2, y: MAZE_SIZE - 2 }; // вихід зазвичай правий нижній кут
    gameActive = true;
    gameWinFlag = false;
    steps = 0;
    updateStepCounter();
    gameStatusMsg.innerHTML = "🏃 Використовуй стрілки (←↑↓→) або WASD! Знайди зелений вихід!";
    gameStatusMsg.classList.remove('win');
    drawMaze();  // перемалювати
}

/**
 * Оновлює лічильник кроків на панелі
 */
function updateStepCounter() {
    if (stepCounterSpan) stepCounterSpan.innerText = steps;
}

// ---------- 2. Малювання всього: стіни, гравець (синій квадрат), вихід (зелений квадрат) ----------
/**
 * Головна функція малювання лабіринту, гравця та виходу на canvas.
 * Стіни малюються темно-сірим кольором, проходи — світлим.
 * Гравець — синій квадрат, вихід — зелений квадрат.
 */
function drawMaze() {
    if (!ctx) return;
    // Малюємо сітку лабіринту
    for (let row = 0; row < MAZE_SIZE; row++) {
        for (let col = 0; col < MAZE_SIZE; col++) {
            const x = col * CELL_SIZE;
            const y = row * CELL_SIZE;
            if (maze[row][col] === 0) {
                // Стіна: темний колір з текстурою
                ctx.fillStyle = "#1e2a32";
                ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
                ctx.fillStyle = "#0f1a1f";
                ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
            } else {
                // Прохід: світлий фон
                ctx.fillStyle = "#e8f0e8";
                ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
                ctx.fillStyle = "#cbdccb";
                ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
            }
        }
    }
    
    // Малюємо ВИХІД (зелений квадрат) поверх лабіринту, але не затираючи гравця (вихід буде під гравцем)
    const exitX = exit.x * CELL_SIZE;
    const exitY = exit.y * CELL_SIZE;
    ctx.fillStyle = "#2ecc71";
    ctx.shadowBlur = 0;
    ctx.fillRect(exitX + 4, exitY + 4, CELL_SIZE - 8, CELL_SIZE - 8);
    ctx.fillStyle = "#27ae60";
    ctx.fillRect(exitX + 6, exitY + 6, CELL_SIZE - 12, CELL_SIZE - 12);
    // Додаємо блиск
    ctx.fillStyle = "#a3e4a3";
    ctx.fillRect(exitX + 10, exitY + 10, CELL_SIZE - 20, CELL_SIZE - 20);
    
    // Малюємо ГРАВЦЯ (синій квадрат)
    const playerX = player.x * CELL_SIZE;
    const playerY = player.y * CELL_SIZE;
    ctx.fillStyle = "#3498db";
    ctx.shadowBlur = 5;
    ctx.shadowColor = "#2980b9";
    ctx.fillRect(playerX + 5, playerY + 5, CELL_SIZE - 10, CELL_SIZE - 10);
    ctx.fillStyle = "#5dade2";
    ctx.fillRect(playerX + 8, playerY + 8, CELL_SIZE - 16, CELL_SIZE - 16);
    ctx.shadowBlur = 0;
    
    // Додаткове обрамлення ліній сітки для чіткості
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= MAZE_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
}

// ---------- 3. Перевірка перемоги (при досягненні виходу) ----------
/**
 * Перевіряє, чи співпадають координати гравця з координатами виходу.
 * Якщо так – показує повідомлення "Ти переміг!", деактивує гру.
 */
function checkVictory() {
    if (player.x === exit.x && player.y === exit.y && gameActive === true) {
        gameActive = false;
        gameWinFlag = true;
        gameStatusMsg.innerHTML = "🏆 ТИ ПЕРЕМІГ! 🏆 Вітаємо! Натисніть 'Нова гра' для продовження.";
        gameStatusMsg.classList.add('win');
        drawMaze();
        // Додаткове сповіщення
        setTimeout(() => {
            if(!gameActive) alert("🎉 Вітаємо! Ти знайшов вихід із лабіринту! 🎉");
        }, 50);
    }
}

// ---------- 4. Управління стрілками (не можна проходити крізь стіни) ----------
/**
 * Спроба перемістити гравця в заданому напрямку (dx, dy).
 * Перевіряє, чи нова клітинка є проходом (maze[newY][newX] === 1) і чи гра активна.
 * Якщо так – оновлює позицію, збільшує лічильник кроків і перемальовує.
 * @param {number} dx - зміна по X (стовпці)
 * @param {number} dy - зміна по Y (рядки)
 */
function tryMove(dx, dy) {
    if (!gameActive) return false;
    
    const newX = player.x + dx;
    const newY = player.y + dy;
    
    // Перевірка меж лабіринту
    if (newX < 0 || newX >= MAZE_SIZE || newY < 0 || newY >= MAZE_SIZE) return false;
    
    // Перевірка на стіну: 0 - стіна, 1 - прохід
    if (maze[newY][newX] === 1) {
        // Рух дозволено
        player.x = newX;
        player.y = newY;
        steps++;
        updateStepCounter();
        drawMaze();
        checkVictory();   // після кожного кроку перевіряємо чи не на виході
        return true;
    }
    return false;
}

// ---------- Обробка подій клавіатури (стрілки та WASD) ----------
/**
 * Слухач подій клавіатури. Викликає tryMove відповідно до натиснутої клавіші.
 * Блокує стандартну поведінку для стрілок.
 * @param {KeyboardEvent} e
 */
function handleKeyDown(e) {
    const key = e.key;
    // Стрілки або WASD
    let dx = 0, dy = 0;
    switch (key) {
        case 'ArrowUp': case 'w': case 'W': dy = -1; break;
        case 'ArrowDown': case 's': case 'S': dy = 1; break;
        case 'ArrowLeft': case 'a': case 'A': dx = -1; break;
        case 'ArrowRight': case 'd': case 'D': dx = 1; break;
        default: return;
    }
    e.preventDefault();   // запобігає скролу сторінки
    tryMove(dx, dy);
}

// ---------- Ініціалізація та кнопки (зв'язок з UI) ----------
/**
 * Налаштовує обробники подій, кнопки скидання, початковий стан.
 */
function initGame() {
    resetGame();           // генерує перший лабіринт і малює
    window.addEventListener('keydown', handleKeyDown);
    
    // Кнопка "Нова гра"
    const resetBtn = document.getElementById('resetGameBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            resetGame();
        });
    }
    
    // Обробники для кнопок складності (додатковий функціонал, але для базової гри рівень складності можна налаштувати через розмір? За умовою завдання складність не впливає на базову механіку, але додамо підтримку)
    // Для цього завдання основна вимога - лабіринт 15х15, керування, синій гравець, зелений вихід, повідомлення про перемогу.
    // Проте додамо зміну складності через регенерацію лабіринту (для різних варіантів лабіринт залишається 15х15, але можна додати різну щільність – ні, краще просто перегенерація)
    const diffBtns = document.querySelectorAll('.diff-btn');
    diffBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            diffBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            resetGame();  // просто генеруємо новий лабіринт, складність лише візуальна
            gameStatusMsg.innerHTML = `⭐ Рівень: ${btn.innerText} — новий лабіринт!`;
        });
    });
}

// Запуск гри після повного завантаження DOM
document.addEventListener('DOMContentLoaded', initGame);