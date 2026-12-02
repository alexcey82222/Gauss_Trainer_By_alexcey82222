class Fraction {
    constructor(numerator, denominator = 1) {
        if (denominator === 0) {
            throw new Error("Знаменатель не может быть равен нулю");
        }
        // Переносим минус в числитель
        if (denominator < 0) {
            numerator = -numerator;
            denominator = -denominator;
        }
        const common = Fraction.gcd(Math.abs(numerator), Math.abs(denominator));
        this.num = numerator / common;
        this.den = denominator / common;
    }

    static gcd(a, b) {
        while (b !== 0) {
            let temp = b;
            b = a % b;
            a = temp;
        }
        return a;
    }

    static fromString(str) {
        str = String(str).trim().replace(',', '.');
        if (!str) return null;

        if (str.includes('/')) {
            const parts = str.split('/');
            if (parts.length !== 2) return null;
            const n = parseInt(parts[0], 10);
            const d = parseInt(parts[1], 10);
            if (isNaN(n) || isNaN(d) || d === 0) return null;
            return new Fraction(n, d);
        }

        if (str.includes('.')) {
            const num = parseFloat(str);
            if (isNaN(num)) return null;
            const decPart = str.split('.')[1];
            const den = Math.pow(10, decPart.length);
            return new Fraction(Math.round(num * den), den);
        }

        const intVal = parseInt(str, 10);
        if (isNaN(intVal)) return null;
        return new Fraction(intVal, 1);
    }

    add(other) {
        return new Fraction(this.num * other.den + other.num * this.den, this.den * other.den);
    }

    sub(other) {
        return new Fraction(this.num * other.den - other.num * this.den, this.den * other.den);
    }

    mul(other) {
        return new Fraction(this.num * other.num, this.den * other.den);
    }

    div(other) {
        if (other.num === 0) throw new Error("Деление на ноль");
        return new Fraction(this.num * other.den, this.den * other.num);
    }

    equals(other) {
        return this.num === other.num && this.den === other.den;
    }

    isZero() {
        return this.num === 0;
    }

    clone() {
        return new Fraction(this.num, this.den);
    }

    toString() {
        if (this.den === 1 || this.num === 0) return `${this.num}`;
        return `${this.num}/${this.den}`;
    }
}
