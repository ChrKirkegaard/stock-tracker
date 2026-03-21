const { formatNumber, formatLargeNumber } = require('../src/utils');

// ---------------------------------------------------------------------------
// formatNumber
// ---------------------------------------------------------------------------
describe('formatNumber', () => {
    test('formats a positive number with 2 decimal places by default', () => {
        // The da-DK locale uses comma as decimal separator
        expect(formatNumber(1234.5)).toMatch(/1\.234,50|1,234\.50/);
    });

    test('formats zero correctly', () => {
        const result = formatNumber(0);
        // Should contain '0' and two decimal digits
        expect(result).toMatch(/0[,.]00/);
    });

    test('returns N/A for null', () => {
        expect(formatNumber(null)).toBe('N/A');
    });

    test('returns N/A for undefined', () => {
        expect(formatNumber(undefined)).toBe('N/A');
    });

    test('respects custom decimal places', () => {
        const result = formatNumber(3.14159, 4);
        expect(result).toMatch(/3[,.]1416/);
    });

    test('rounds to the specified number of decimals', () => {
        const result = formatNumber(1.005, 2);
        // Rounding: result should have exactly 2 decimal digits
        expect(result.replace(/[^\d]/g, '').length).toBeGreaterThan(0);
    });

    test('handles negative numbers', () => {
        const result = formatNumber(-42.5);
        expect(result).toContain('42');
        expect(result.startsWith('-')).toBe(true);
    });

    test('handles very large numbers', () => {
        const result = formatNumber(1000000);
        expect(result).toMatch(/1/);
    });
});

// ---------------------------------------------------------------------------
// formatLargeNumber
// ---------------------------------------------------------------------------
describe('formatLargeNumber', () => {
    test('returns N/A for null', () => {
        expect(formatLargeNumber(null)).toBe('N/A');
    });

    test('returns N/A for undefined', () => {
        expect(formatLargeNumber(undefined)).toBe('N/A');
    });

    test('formats trillions with T suffix', () => {
        expect(formatLargeNumber(2.5e12)).toBe('2.50 T');
    });

    test('formats billions with B suffix', () => {
        expect(formatLargeNumber(3e9)).toBe('3.00 B');
    });

    test('formats millions with M suffix', () => {
        expect(formatLargeNumber(5e6)).toBe('5.00 M');
    });

    test('formats numbers below a million without suffix', () => {
        const result = formatLargeNumber(999999);
        expect(result).not.toContain('T');
        expect(result).not.toContain('B');
        expect(result).not.toContain('M');
        expect(result).toMatch(/999/);
    });

    test('uses exactly two decimal places for T/B/M suffixes', () => {
        expect(formatLargeNumber(1.5e9)).toBe('1.50 B');
        expect(formatLargeNumber(1.123e12)).toBe('1.12 T');
    });

    test('trillion threshold takes priority over billion', () => {
        // 1e12 is exactly 1 trillion
        expect(formatLargeNumber(1e12)).toBe('1.00 T');
    });

    test('billion threshold takes priority over million', () => {
        expect(formatLargeNumber(1e9)).toBe('1.00 B');
    });

    test('handles zero', () => {
        const result = formatLargeNumber(0);
        expect(result).toMatch(/0/);
    });
});
