/**
 * Tests for fetchStockData.
 *
 * All network calls are mocked so the tests run offline and never hit the
 * real Alpha Vantage API.
 */
const { fetchStockData } = require('../src/utils');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeQuoteResponse(symbol = 'AAPL') {
    return {
        'Global Quote': {
            '01. symbol': symbol,
            '02. open': '150.00',
            '03. high': '155.00',
            '04. low': '148.00',
            '05. price': '152.50',
            '06. volume': '75000000',
            '09. change': '2.50',
            '10. change percent': '1.67%',
        },
    };
}

function makeHistoryResponse() {
    const timeSeries = {};
    for (let i = 0; i < 10; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        timeSeries[d.toISOString().split('T')[0]] = {
            '1. open': '149.00',
            '2. high': '153.00',
            '3. low': '147.00',
            '4. close': String(150 + i),
            '5. volume': '80000000',
        };
    }
    return { 'Time Series (Daily)': timeSeries };
}

function mockFetch(...responses) {
    let call = 0;
    global.fetch = jest.fn(() => {
        const res = responses[call++ % responses.length];
        return Promise.resolve({
            json: () => Promise.resolve(res),
        });
    });
}

afterEach(() => {
    jest.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// useDemoData flag
// ---------------------------------------------------------------------------
describe('fetchStockData – useDemoData flag', () => {
    test('returns demo data immediately when useDemoData is true', async () => {
        const result = await fetchStockData('AAPL', { useDemoData: true });
        expect(result.symbol).toBe('AAPL');
        expect(result.historicalData.length).toBeGreaterThan(0);
        // fetch should never be called
        expect(global.fetch).toBeUndefined();
    });
});

// ---------------------------------------------------------------------------
// Happy path – valid API responses
// ---------------------------------------------------------------------------
describe('fetchStockData – successful API response', () => {
    test('returns structured stock data on a valid response', async () => {
        mockFetch(makeQuoteResponse('AAPL'), makeHistoryResponse());

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });

        expect(result.symbol).toBe('AAPL');
        expect(result.price).toBe(152.5);
        expect(result.change).toBe(2.5);
        expect(result.changePercent).toBeCloseTo(1.67, 1);
        expect(result.high).toBe(155);
        expect(result.low).toBe(148);
        expect(result.open).toBe(150);
        expect(result.volume).toBe(75000000);
        expect(result.marketCap).toBeNull();
    });

    test('historicalData is sorted in ascending date order', async () => {
        mockFetch(makeQuoteResponse(), makeHistoryResponse());

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });

        for (let i = 1; i < result.historicalData.length; i++) {
            expect(result.historicalData[i].date >= result.historicalData[i - 1].date).toBe(true);
        }
    });

    test('resolves company name from POPULAR_STOCKS', async () => {
        mockFetch(makeQuoteResponse('AAPL'), makeHistoryResponse());

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });
        expect(result.name).toBe('Apple Inc.');
    });

    test('uses symbol as name when not in POPULAR_STOCKS', async () => {
        mockFetch(makeQuoteResponse('XYZ'), makeHistoryResponse());

        const result = await fetchStockData('XYZ', { apiKey: 'TEST' });
        expect(result.name).toBe('XYZ');
    });
});

// ---------------------------------------------------------------------------
// API rate-limit / informational responses → fallback to demo data
// ---------------------------------------------------------------------------
describe('fetchStockData – rate-limit fallback', () => {
    test('falls back to demo data when quote response contains a Note', async () => {
        mockFetch({ Note: 'API call frequency exceeded.' });

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });
        expect(result.symbol).toBe('AAPL');
        expect(result.historicalData.length).toBeGreaterThan(0);
    });

    test('falls back to demo data when quote response contains Information', async () => {
        mockFetch({ Information: 'Your API key has exceeded the rate limit.' });

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });
        expect(result.symbol).toBe('AAPL');
    });

    test('falls back to demo data when history response contains a Note', async () => {
        mockFetch(makeQuoteResponse(), { Note: 'Rate limit hit.' });

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });
        expect(result.symbol).toBe('AAPL');
        expect(result.historicalData.length).toBeGreaterThan(0);
    });
});

// ---------------------------------------------------------------------------
// Invalid / empty API responses → fallback to demo data
// ---------------------------------------------------------------------------
describe('fetchStockData – invalid response fallback', () => {
    test('falls back when Global Quote is empty', async () => {
        mockFetch({ 'Global Quote': {} }, makeHistoryResponse());

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });
        expect(result.symbol).toBe('AAPL');
        expect(result.historicalData.length).toBeGreaterThan(0);
    });

    test('falls back when Time Series (Daily) is missing', async () => {
        mockFetch(makeQuoteResponse(), {});

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });
        expect(result.symbol).toBe('AAPL');
    });
});

// ---------------------------------------------------------------------------
// Network errors → fallback to demo data
// ---------------------------------------------------------------------------
describe('fetchStockData – network error fallback', () => {
    test('falls back to demo data when fetch throws', async () => {
        global.fetch = jest.fn(() => Promise.reject(new Error('Network failure')));

        const result = await fetchStockData('AAPL', { apiKey: 'TEST' });
        expect(result.symbol).toBe('AAPL');
        expect(result.historicalData.length).toBeGreaterThan(0);
    });

    test('does not throw on network error', async () => {
        global.fetch = jest.fn(() => Promise.reject(new Error('Timeout')));

        await expect(fetchStockData('AAPL', { apiKey: 'TEST' })).resolves.toBeDefined();
    });
});
