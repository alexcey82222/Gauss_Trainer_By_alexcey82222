function cloneMatrix(matrix) {
    return matrix.map(row => row.map(cell => cell.clone()));
}

// Прибавить к targetRow строку sourceRow, умноженную на multiplier
function addMultipleOfRow(matrix, targetIdx, sourceIdx, multiplier) {
    const next = cloneMatrix(matrix);
    const cols = next[0].length;
    for (let j = 0; j < cols; j++) {
        next[targetIdx][j] = next[targetIdx][j].add(next[sourceIdx][j].mul(multiplier));
    }
    return next;
}

// Поменять две строки местами
function swapRows(matrix, rowA, rowB) {
    const next = cloneMatrix(matrix);
    const temp = next[rowA];
    next[rowA] = next[rowB];
    next[rowB] = temp;
    return next;
}

// Проверка введённых корней
function checkUserAnswers(userFractions, expectedSolution) {
    if (!expectedSolution) return false;
    if (userFractions.length !== expectedSolution.length) return false;
    return userFractions.every((ans, idx) => ans && ans.equals(expectedSolution[idx]));
}
