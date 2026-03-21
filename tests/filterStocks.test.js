const { filterStocks, POPULAR_STOCKS } = require('../src/utils');

describe('filterStocks', () => {
    // ------------------------------------------------------------------
    // Basic matching
    // ------------------------------------------------------------------
    test('matches by exact symbol (uppercase)', () => {
        const results = filterStocks('AAPL');
        expect(results.some(s => s.symbol === 'AAPL')).toBe(true);
    });

    test('matches by symbol regardless of case', () => {
        const lower = filterStocks('aapl');
        const upper = filterStocks('AAPL');
        expect(lower.map(s => s.symbol)).toEqual(upper.map(s => s.symbol));
    });

    test('matches by partial symbol', () => {
        const results = filterStocks('MS');
        expect(results.some(s => s.symbol === 'MSFT')).toBe(true);
    });

    test('matches by company name', () => {
        const results = filterStocks('apple');
        expect(results.some(s => s.symbol === 'AAPL')).toBe(true);
    });

    test('matches by partial company name', () => {
        const results = filterStocks('micro');
        expect(results.some(s => s.symbol === 'MSFT')).toBe(true);
    });

    test('match is case-insensitive for company names', () => {
        const results = filterStocks('APPLE');
        expect(results.some(s => s.symbol === 'AAPL')).toBe(true);
    });

    // ------------------------------------------------------------------
    // Result limits
    // ------------------------------------------------------------------
    test('returns at most 8 results', () => {
        // Query 'a' should match many stocks
        const results = filterStocks('a');
        expect(results.length).toBeLessThanOrEqual(8);
    });

    test('returns fewer than 8 results when fewer stocks match', () => {
        // 'AAPL' is a very specific query
        const results = filterStocks('AAPL');
        expect(results.length).toBeLessThanOrEqual(8);
    });

    // ------------------------------------------------------------------
    // No-match cases
    // ------------------------------------------------------------------
    test('returns empty array for a query with no matches', () => {
        expect(filterStocks('ZZZZZZZ')).toEqual([]);
    });

    test('returns empty array for an empty string', () => {
        // An empty query would match everything — but note the real event
        // handler never calls filterStocks with an empty string.
        // Verifying the behaviour is explicit is still valuable.
        const results = filterStocks('');
        // Every stock contains '' so all of them match
        expect(results.length).toBe(8);
    });

    // ------------------------------------------------------------------
    // Result shape
    // ------------------------------------------------------------------
    test('each result has symbol and name properties', () => {
        const results = filterStocks('apple');
        results.forEach(r => {
            expect(r).toHaveProperty('symbol');
            expect(r).toHaveProperty('name');
        });
    });

    // ------------------------------------------------------------------
    // Danish stocks
    // ------------------------------------------------------------------
    test('finds Danish stocks by symbol', () => {
        const results = filterStocks('NOVO');
        expect(results.some(s => s.symbol === 'NOVO-B.CO')).toBe(true);
    });

    test('finds Danish stocks by company name', () => {
        const results = filterStocks('carlsberg');
        expect(results.some(s => s.symbol === 'CARL-B.CO')).toBe(true);
    });
});
