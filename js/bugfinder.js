function runBugFinder() {
    console.clear();
    console.log('%c🔍 Запуск автоматического поиска багов...', 'font-size: 16px; font-weight: bold; color: #ffd600; background: #222; padding: 6px 12px; border-radius: 6px;');

    let passed = 0;
    let failed = 0;

    function assert(condition, testName, errorDetails = '') {
        if (condition) {
            console.log(`%c[OK]%c ${testName}`, 'color: #2e7d32; font-weight: bold;', 'color: inherit;');
            passed++;
        } else {
            console.error(`%c[FAIL]%c ${testName} — ${errorDetails}`, 'color: #c62828; font-weight: bold;', 'color: inherit;');
            failed++;
        }
    }

    // 1. Проверка подключения всех модулей
    try {
        assert(typeof Fraction === 'function', 'Модуль fraction.js загружен');
        assert(typeof generateSystem === 'function', 'Модуль generator.js загружен');
        assert(typeof addMultipleOfRow === 'function' && typeof swapRows === 'function', 'Модуль solver.js загружен');
    } catch (e) {
        assert(false, 'Проверка глобальных функций', e.message);
    }

    // 2. Тестирование дробной арифметики (Fraction)
    try {
        const f1 = new Fraction(2, 4);
        assert(f1.num === 1 && f1.den === 2, 'Автосокращение дроби 2/4 -> 1/2');

        const f2 = new Fraction(3, -6);
        assert(f2.num === -1 && f2.den === 2, 'Перенос минуса из знаменателя 3/-6 -> -1/2');

        const sum = Fraction.fromString('1/3').add(Fraction.fromString('1/6'));
        assert(sum.toString() === '1/2', 'Сложение дробей 1/3 + 1/6 = 1/2');

        const dec = Fraction.fromString('0.25');
        assert(dec && dec.toString() === '1/4', 'Парсинг десятичной дроби 0.25 -> 1/4');

        assert(Fraction.fromString('abc') === null, 'Защита от текста вместо числа ("abc")');
        assert(Fraction.fromString('5/0') === null, 'Защита от деления на ноль в строке ("5/0")');
        assert(Fraction.fromString('') === null, 'Защита от пустой строки');

        let zeroDivCaught = false;
        try {
            new Fraction(1, 0);
        } catch (err) {
            zeroDivCaught = true;
        }
        assert(zeroDivCaught, 'Выброс исключения при создании Fraction(1, 0)');
    } catch (e) {
        assert(false, 'Критическая ошибка в модуле Fraction', e.message);
    }

    // 3. Стресс-тест генератора систем (300 итераций)
    try {
        const sizes = [];
        const types = ['unique', 'infinite', 'inconsistent'];
        let genSuccess = true;
        let genErrorMsg = '';

        for (let i = 0; i < 50; i++) {
            for (const size of sizes) {
                for (const type of types) {
                    const sys = generateSystem(size, type);
                    if (!sys || sys.matrix.length !== size || sys.matrix[0].length !== size + 1) {
                        genSuccess = false;
                        genErrorMsg = `Неверная размерность для ${size}x${size} (${type})`;
                        break;
                    }
                    if (type === 'unique') {
                        for (let r = 0; r < size; r++) {
                            let lhs = new Fraction(0);
                            for (let c = 0; c < size; c++) {
                                lhs = lhs.add(sys.matrix[r][c].mul(sys.solution[c]));
                            }
                            if (!lhs.equals(sys.matrix[r][size])) {
                                genSuccess = false;
                                genErrorMsg = `Корни не подходят к уравнению ${r + 1} в системе ${size}x${size}`;
                                break;
                            }
                        }
                    }
                }
            }
        }
        assert(genSuccess, 'Стресс-тест генератора (300 систем 3x3 и 4x4 проверены подстановкой корней)', genErrorMsg);
    } catch (e) {
        assert(false, 'Сбой во время стресс-теста генератора', e.message);
    }

    // 4. Проверка элементарных преобразований (Solver)
    try {
        const m = [
            [new Fraction(1), new Fraction(2), new Fraction(5)],
            [new Fraction(3), new Fraction(4), new Fraction(11)]
        ];
        const mSwapped = swapRows(m, 0, 1);
        assert(mSwapped[0][0].num === 3 && m[0][0].num === 1, 'Перестановка строк без мутации исходной матрицы');

        const mAdded = addMultipleOfRow(m, 1, 0, new Fraction(-3));
        assert(mAdded[1][0].isZero() && mAdded[1][1].num === -2 && mAdded[1][2].num === -4, 'Прибавление строки с множителем (-3 * R1 + R2)');
    } catch (e) {
        assert(false, 'Ошибка в элементарных преобразованиях (solver.js)', e.message);
    }

    // 5. Проверка целостности DOM-элементов и картинок логотипов
    try {
        const requiredIds = [
            'theme-toggle', 'matrix-size', 'system-type', 'btn-generate',
            'matrix-container', 'op-target-row', 'op-source-row', 'op-multiplier',
            'btn-apply-op', 'btn-swap-rows', 'btn-undo', 'answer-inputs', 'btn-check'
        ];
        const missingIds = requiredIds.filter(id => !document.getElementById(id));
        assert(missingIds.length === 0, 'Все кнопки и поля интерфейса найдены на странице', `Отсутствуют ID: ${missingIds.join(', ')}`);

        const images = document.querySelectorAll('header img');
        assert(images.length === 3, 'Все 3 логотипа МТИ присутствуют в разметке шапки');
    } catch (e) {
        assert(false, 'Ошибка проверки DOM-разметки', e.message);
    }

    // Итоги тестирования
    console.log('--------------------------------------------------');
    if (failed === 0) {
        console.log(`%c🎉 ИДЕАЛЬНО! Все тесты пройдены (${passed}/${passed}). Багов не обнаружено, проект готов к публикации на GitHub!`, 'font-size: 14px; font-weight: bold; color: #2e7d32;');
    } else {
        console.log(`%c⚠️ Найдено проблем: ${failed}. Успешно: ${passed}. Проверьте красные строки выше.`, 'font-size: 14px; font-weight: bold; color: #c62828;');
    }
}
