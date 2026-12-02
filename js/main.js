let currentSystem = null;
let currentMatrix = null;
let history = [];

// Элементы DOM
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeText = document.getElementById('theme-text');

const sizeSelect = document.getElementById('matrix-size');
const typeSelect = document.getElementById('system-type');
const generateBtn = document.getElementById('btn-generate');

const matrixContainer = document.getElementById('matrix-container');
const targetRowSelect = document.getElementById('op-target-row');
const sourceRowSelect = document.getElementById('op-source-row');
const multiplierInput = document.getElementById('op-multiplier');
const applyOpBtn = document.getElementById('btn-apply-op');
const swapRowsBtn = document.getElementById('btn-swap-rows');
const undoBtn = document.getElementById('btn-undo');

const answerInputsContainer = document.getElementById('answer-inputs');
const checkBtn = document.getElementById('btn-check');
const feedbackEl = document.getElementById('feedback-message');

// --- Переключение темы ---
function initTheme() {
    const savedTheme = localStorage.getItem('mti-gauss-theme') || 'light';
    applyTheme(savedTheme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mti-gauss-theme', theme);
    if (theme === 'dark') {
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Светлая тема';
    } else {
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Тёмная тема';
    }
}

themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
});

// --- Рендер матрицы и контролов ---
function renderMatrix() {
    const rows = currentMatrix.length;
    const cols = currentMatrix[0].length;

    // 1 колонка под метку строки (R1, R2...) + cols колонок матрицы
    matrixContainer.style.gridTemplateColumns = `auto repeat(${cols}, minmax(64px, auto))`;
    matrixContainer.innerHTML = '';

    for (let i = 0; i < rows; i++) {
        const label = document.createElement('div');
        label.className = 'row-label';
        label.textContent = `R${i + 1}`;
        matrixContainer.appendChild(label);

        for (let j = 0; j < cols; j++) {
            const cell = document.createElement('div');
            cell.className = 'matrix-cell';
            if (j === cols - 1) {
                cell.classList.add('rhs'); // Вертикальная черта расширенной матрицы
            }
            cell.textContent = currentMatrix[i][j].toString();
            matrixContainer.appendChild(cell);
        }
    }

    undoBtn.disabled = history.length === 0;
}

function setupControls(size, type) {
    // Заполняем селекты выбора строк
    targetRowSelect.innerHTML = '';
    sourceRowSelect.innerHTML = '';
    for (let i = 0; i < size; i++) {
        const opt1 = new Option(`R${i + 1}`, i);
        const opt2 = new Option(`R${i + 1}`, i);
        targetRowSelect.appendChild(opt1);
        sourceRowSelect.appendChild(opt2);
    }
    if (size > 1) targetRowSelect.value = 1;

    // Поля ввода ответа
    answerInputsContainer.innerHTML = '';
    if (type === 'unique') {
        for (let i = 0; i < size; i++) {
            const wrapper = document.createElement('div');
            wrapper.className = 'answer-item';
            wrapper.innerHTML = `
                <label for="ans-${i}"><strong>x<sub>${i + 1}</sub> =</strong></label>
                <input type="text" id="ans-${i}" class="text-input small" placeholder="0">
            `;
            answerInputsContainer.appendChild(wrapper);
        }
    } else {
        const selectSpecial = document.createElement('select');
        selectSpecial.id = 'special-answer';
        selectSpecial.className = 'select-input';
        selectSpecial.innerHTML = `
            <option value="">-- Выберите вывод о совместности --</option>
            <option value="unique">Система имеет единственное решение</option>
            <option value="infinite">Бесконечно много решений (система неопределённая)</option>
            <option value="inconsistent">Решений нет (система несовместная)</option>
        `;
        answerInputsContainer.appendChild(selectSpecial);
    }

    hideFeedback();
}

function showFeedback(text, isSuccess) {
    feedbackEl.textContent = text;
    feedbackEl.className = `feedback ${isSuccess ? 'success' : 'error'}`;
}

function hideFeedback() {
    feedbackEl.className = 'feedback';
    feedbackEl.textContent = '';
}

// --- Обработчики действий ---
function startNewTask() {
    const size = parseInt(sizeSelect.value, 10);
    const type = typeSelect.value;
    currentSystem = generateSystem(size, type);
    currentMatrix = cloneMatrix(currentSystem.matrix);
    history = [];
    setupControls(size, type);
    renderMatrix();
}

generateBtn.addEventListener('click', startNewTask);

applyOpBtn.addEventListener('click', () => {
    const targetIdx = parseInt(targetRowSelect.value, 10);
    const sourceIdx = parseInt(sourceRowSelect.value, 10);
    const mult = Fraction.fromString(multiplierInput.value);

    if (targetIdx === sourceIdx) {
        showFeedback('Выберите две разные строки для сложения.', false);
        return;
    }
    if (!mult || mult.isZero()) {
        showFeedback('Введите корректный ненулевой множитель (например: -2 или 1/3).', false);
        return;
    }

    hideFeedback();
    history.push(cloneMatrix(currentMatrix));
    currentMatrix = addMultipleOfRow(currentMatrix, targetIdx, sourceIdx, mult);
    multiplierInput.value = '';
    renderMatrix();
});

swapRowsBtn.addEventListener('click', () => {
    const rowA = parseInt(targetRowSelect.value, 10);
    const rowB = parseInt(sourceRowSelect.value, 10);

    if (rowA === rowB) {
        showFeedback('Выберите две разные строки для перестановки.', false);
        return;
    }

    hideFeedback();
    history.push(cloneMatrix(currentMatrix));
    currentMatrix = swapRows(currentMatrix, rowA, rowB);
    renderMatrix();
});

undoBtn.addEventListener('click', () => {
    if (history.length === 0) return;
    currentMatrix = history.pop();
    hideFeedback();
    renderMatrix();
});

checkBtn.addEventListener('click', () => {
    if (currentSystem.type === 'unique') {
        const size = currentSystem.solution.length;
        const userAnswers = [];
        for (let i = 0; i < size; i++) {
            const val = document.getElementById(`ans-${i}`).value;
            const frac = Fraction.fromString(val);
            if (!frac) {
                showFeedback(`Проверьте формат ввода для x${i + 1}. Допускаются целые числа и дроби (например, -3/2).`, false);
                return;
            }
            userAnswers.push(frac);
        }

        if (checkUserAnswers(userAnswers, currentSystem.solution)) {
            showFeedback('Верно! Система решена правильно. Отличная подготовка к экзамену!', true);
        } else {
            showFeedback('Пока есть ошибка в корнях. Проверьте вычисления при обратном ходе Гаусса.', false);
        }
    } else {
        const selected = document.getElementById('special-answer').value;
        if (!selected) {
            showFeedback('Выберите один из вариантов из списка.', false);
            return;
        }
        if (selected === currentSystem.type) {
            showFeedback('Абсолютно верно! Вы правильно определили тип системы по ступенчатому виду.', true);
        } else {
            showFeedback('Неверно. Приведите матрицу до конца к ступенчатому виду и посмотрите на последнюю строку.', false);
        }
    }
});

// Запуск при загрузке
initTheme();
startNewTask();
