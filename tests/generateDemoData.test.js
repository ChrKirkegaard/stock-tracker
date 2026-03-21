const { generateDemoData, POPULAR_STOCKS } = require('../src/utils');

describe('generateDemoData', () => {
    let data;

    beforeEach(() => {
        data = generateDemoData('AAPL');
    });

    // ------------------------------------------------------------------
    // Return shape
    // ------------------------------------------------------------------
    test('returns an object with all required fields', () => {
        expect(data).toMatchObject({
            symbol: expect.any(String),
            name: expect.any(String),
            price: expect.any(Number),
            change: expect.any(Number),
            changePercent: expect.any(Number),
            high: expect.any(Number),
            low: expect.any(Number),
            open: expect.any(Number),
            volume: expect.any(Number),
            marketCap: expect.any(Number),
            historicalData: expect.any(Array),
        });
    });

    test('echoes the requested symbol', () => {
        expect(data.symbol).toBe('AAPL');
    });

    test('resolves the company name for known symbols', () => {
        const known = POPULAR_STOCKS.find(s => s.symbol === 'AAPL');
        expect(data.name).toBe(known.name);
    });

    test('uses the symbol as the name for unknown symbols', () => {
        const unknown = generateDemoData('UNKNOWN');
        expect(unknown.name).toBe('UNKNOWN');
    });

    // ------------------------------------------------------------------
    // Price constraints
    // ------------------------------------------------------------------
    test('price is in the range [100, 500]', () => {
        for (let i = 0; i < 20; i++) {
            const d = generateDemoData('AAPL');
            expect(d.price).toBeGreaterThanOrEqual(100);
            expect(d.price).toBeLessThanOrEqual(500);
        }
    });

    test('high is slightly above price (price * 1.02)', () => {
        expect(data.high).toBeCloseTo(data.price * 1.02, 5);
    });

    test('low is slightly below price (price * 0.98)', () => {
        expect(data.low).toBeCloseTo(data.price * 0.98, 5);
    });

    test('volume is at least 1 000 000', () => {
        expect(data.volume).toBeGreaterThanOrEqual(1_000_000);
    });

    test('marketCap is a positive integer', () => {
        expect(data.marketCap).toBeGreaterThan(0);
        expect(Number.isInteger(data.marketCap)).toBe(true);
    });

    // ------------------------------------------------------------------
    // Historical data
    // ------------------------------------------------------------------
    test('historicalData contains 366 entries (0..365 days back)', () => {
        expect(data.historicalData).toHaveLength(366);
    });

    test('each historicalData entry has date and close fields', () => {
        data.historicalData.forEach(entry => {
            expect(entry).toHaveProperty('date');
            expect(entry).toHaveProperty('close');
            expect(typeof entry.date).toBe('string');
            expect(typeof entry.close).toBe('number');
        });
    });

    test('dates in historicalData are in YYYY-MM-DD format', () => {
        const iso = /^\d{4}-\d{2}-\d{2}$/;
        data.historicalData.forEach(entry => {
            expect(entry.date).toMatch(iso);
        });
    });

    test('historicalData is in chronological order', () => {
        for (let i = 1; i < data.historicalData.length; i++) {
            expect(data.historicalData[i].date >= data.historicalData[i - 1].date).toBe(true);
        }
    });

    test('all close prices are positive', () => {
        data.historicalData.forEach(entry => {
            expect(entry.close).toBeGreaterThan(0);
        });
    });

    test('changePercent equals change / price * 100', () => {
        expect(data.changePercent).toBeCloseTo((data.change / data.price) * 100, 10);
    });
});
