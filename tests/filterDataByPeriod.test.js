const { filterDataByPeriod } = require('../src/utils');

// Helper: generate `count` consecutive day entries ending today
function makeDays(count) {
    const data = [];
    const today = new Date();
    for (let i = count - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        data.push({ date: d.toISOString().split('T')[0], close: 100 + i });
    }
    return data;
}

describe('filterDataByPeriod', () => {
    // ------------------------------------------------------------------
    // Edge cases
    // ------------------------------------------------------------------
    test('returns the input unchanged when historicalData is null', () => {
        expect(filterDataByPeriod(null, '30')).toBeNull();
    });

    test('returns the input unchanged when historicalData is empty', () => {
        expect(filterDataByPeriod([], '30')).toEqual([]);
    });

    // ------------------------------------------------------------------
    // Numeric periods
    // ------------------------------------------------------------------
    test('filters to the last 1 day', () => {
        const data = makeDays(365);
        const result = filterDataByPeriod(data, '1');
        expect(result.length).toBeGreaterThanOrEqual(1);
        expect(result.length).toBeLessThanOrEqual(2); // today ± timezone
    });

    test('filters to roughly the last 7 days', () => {
        const data = makeDays(365);
        const result = filterDataByPeriod(data, '7');
        expect(result.length).toBeGreaterThanOrEqual(7);
        expect(result.length).toBeLessThanOrEqual(8);
    });

    test('filters to roughly the last 30 days', () => {
        const data = makeDays(365);
        const result = filterDataByPeriod(data, '30');
        expect(result.length).toBeGreaterThanOrEqual(30);
        expect(result.length).toBeLessThanOrEqual(31);
    });

    test('filters to roughly the last 365 days', () => {
        const data = makeDays(365);
        const result = filterDataByPeriod(data, '365');
        expect(result.length).toBeGreaterThanOrEqual(364);
        expect(result.length).toBeLessThanOrEqual(366);
    });

    // ------------------------------------------------------------------
    // YTD period
    // ------------------------------------------------------------------
    test('ytd returns only entries from January 1st of the current year', () => {
        const data = makeDays(365);
        const result = filterDataByPeriod(data, 'ytd');
        const startOfYear = new Date(new Date().getFullYear(), 0, 1)
            .toISOString()
            .split('T')[0];
        result.forEach(entry => {
            expect(entry.date >= startOfYear).toBe(true);
        });
    });

    test('ytd result is a subset of the original data', () => {
        const data = makeDays(365);
        const result = filterDataByPeriod(data, 'ytd');
        result.forEach(entry => {
            expect(data).toContainEqual(entry);
        });
    });

    // ------------------------------------------------------------------
    // Fallback: when filtered result is empty, return last 7 entries
    // ------------------------------------------------------------------
    test('falls back to last 7 entries when period filters out all data', () => {
        // All data is from 2 years ago, so a "30 day" filter returns nothing
        const oldData = [];
        for (let i = 0; i < 30; i++) {
            const d = new Date();
            d.setFullYear(d.getFullYear() - 2);
            d.setDate(d.getDate() - i);
            oldData.unshift({ date: d.toISOString().split('T')[0], close: 50 });
        }
        const result = filterDataByPeriod(oldData, '30');
        expect(result.length).toBe(7);
        // Should be the LAST 7 elements of oldData
        expect(result).toEqual(oldData.slice(-7));
    });

    // ------------------------------------------------------------------
    // Data ordering
    // ------------------------------------------------------------------
    test('preserves chronological order in result', () => {
        const data = makeDays(60);
        const result = filterDataByPeriod(data, '30');
        for (let i = 1; i < result.length; i++) {
            expect(result[i].date >= result[i - 1].date).toBe(true);
        }
    });
});
