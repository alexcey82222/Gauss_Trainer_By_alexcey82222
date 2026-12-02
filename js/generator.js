function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randNonZero(min, max) {
    let val = 0;
    while (val === 0) val = randInt(min, max);
    return val;
}

function generateSystem(size, type) {
    // 1. Загадываем целые корни от -4 до 4
    const solution = Array.from({ length: size }, () => new Fraction(randInt(-4, 4)));

    // 2. Создаём верхнетреугольную матрицу с ненулевой диагональю (гарантия невырожденности)
    let matrix = Array.from({ length: size }, () => Array(size + 1).fill(null));

    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if (j < i) {
                matrix[i][j] = new Fraction(0);
            } else if (j === i) {
                matrix[i][j] = new Fraction(randNonZero(-3, 3));
            } else {
                matrix[i][j] = new Fraction(randInt(-3, 3));
            }
        }
    }

    // Вычисляем правую часть (свободные члены)
    for (let i = 0; i < size; i++) {
        let sum = new Fraction(0);
        for (let j = 0; j < size; j++) {
            sum = sum.add(matrix[i][j].mul(solution[j]));
        }
        matrix[i][size] = sum;
    }

    // 3. Модифицируем последнюю строку под выбранный тип системы
    if (type === 'infinite') {
        // Обнуляем последнюю строку (0 = 0)
        for (let j = 0; j <= size; j++) {
            matrix[size - 1][j] = new Fraction(0);
        }
    } else if (type === 'inconsistent') {
        // Делаем противоречие в последней строке (0 = nonZero)
        for (let j = 0; j < size; j++) {
            matrix[size - 1][j] = new Fraction(0);
        }
        matrix[size - 1][size] = new Fraction(randNonZero(-5, 5));
    }

    // 4. Перемешиваем строки элементарными преобразованиями, чтобы скрыть ступенчатый вид
    for (let step = 0; step < size * 3; step++) {
        const r1 = randInt(0, size - 1);
        const r2 = randInt(0, size - 1);
        if (r1 !== r2) {
            const k = new Fraction(randNonZero(-2, 2));
            for (let j = 0; j <= size; j++) {
                matrix[r1][j] = matrix[r1][j].add(matrix[r2][j].mul(k));
            }
        }
    }

    return {
        matrix,
        solution: type === 'unique' ? solution : null,
        type
    };
}
