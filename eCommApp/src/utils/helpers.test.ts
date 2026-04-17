import { describe, it, expect } from 'vitest';
import { formatPrice, calculateTotal, validateEmail } from './helpers';

describe('formatPrice', () => {
    it('formats a regular price', () => {
        expect(formatPrice(9.99)).toBe('$9.99');
    });

    it('formats a whole number price', () => {
        expect(formatPrice(10)).toBe('$10.00');
    });

    it('formats zero', () => {
        expect(formatPrice(0)).toBe('$0.00');
    });

    it('formats a large price with comma separator', () => {
        expect(formatPrice(1234.56)).toBe('$1,234.56');
    });
});

describe('calculateTotal', () => {
    it('calculates total for multiple items', () => {
        const items = [
            { price: 10, quantity: 2 },
            { price: 5, quantity: 3 }
        ];
        expect(calculateTotal(items)).toBe(35);
    });

    it('returns 0 for empty array', () => {
        expect(calculateTotal([])).toBe(0);
    });

    it('handles single item', () => {
        expect(calculateTotal([{ price: 7.5, quantity: 1 }])).toBe(7.5);
    });

    it('handles quantities greater than 1', () => {
        expect(calculateTotal([{ price: 0.5, quantity: 10 }])).toBe(5);
    });
});

describe('validateEmail', () => {
    it('validates a correct email', () => {
        expect(validateEmail('user@example.com')).toBe(true);
    });

    it('validates email with subdomain', () => {
        expect(validateEmail('user@mail.example.com')).toBe(true);
    });

    it('rejects email without @', () => {
        expect(validateEmail('userexample.com')).toBe(false);
    });

    it('rejects email without domain', () => {
        expect(validateEmail('user@')).toBe(false);
    });

    it('rejects email with spaces', () => {
        expect(validateEmail('user @example.com')).toBe(false);
    });

    it('rejects empty string', () => {
        expect(validateEmail('')).toBe(false);
    });
});
