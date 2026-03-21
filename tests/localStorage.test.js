/**
 * Tests for saveToLocalStorage and loadFromLocalStorage.
 *
 * jest-environment-jsdom provides a working localStorage implementation.
 */
const { saveToLocalStorage, loadFromLocalStorage } = require('../src/utils');

beforeEach(() => {
    localStorage.clear();
});

// ---------------------------------------------------------------------------
// saveToLocalStorage
// ---------------------------------------------------------------------------
describe('saveToLocalStorage', () => {
    test('persists the symbols of all tracked stocks', () => {
        const stocks = [
            { symbol: 'AAPL', price: 150 },
            { symbol: 'MSFT', price: 280 },
        ];
        saveToLocalStorage(stocks);

        const raw = localStorage.getItem('trackedStocks');
        expect(JSON.parse(raw)).toEqual(['AAPL', 'MSFT']);
    });

    test('overwrites the previous value on subsequent saves', () => {
        saveToLocalStorage([{ symbol: 'AAPL' }]);
        saveToLocalStorage([{ symbol: 'TSLA' }]);

        const raw = localStorage.getItem('trackedStocks');
        expect(JSON.parse(raw)).toEqual(['TSLA']);
    });

    test('saves an empty array when no stocks are tracked', () => {
        saveToLocalStorage([]);
        const raw = localStorage.getItem('trackedStocks');
        expect(JSON.parse(raw)).toEqual([]);
    });

    test('uses the key "trackedStocks"', () => {
        saveToLocalStorage([{ symbol: 'GOOGL' }]);
        expect(localStorage.getItem('trackedStocks')).not.toBeNull();
    });
});

// ---------------------------------------------------------------------------
// loadFromLocalStorage
// ---------------------------------------------------------------------------
describe('loadFromLocalStorage', () => {
    test('returns the list of symbols that was previously saved', () => {
        localStorage.setItem('trackedStocks', JSON.stringify(['AAPL', 'MSFT']));
        expect(loadFromLocalStorage()).toEqual(['AAPL', 'MSFT']);
    });

    test('returns an empty array when nothing is stored', () => {
        expect(loadFromLocalStorage()).toEqual([]);
    });

    test('returns an empty array when the stored value is invalid JSON', () => {
        localStorage.setItem('trackedStocks', 'not-valid-json{{');
        expect(loadFromLocalStorage()).toEqual([]);
    });

    test('round-trips correctly after save', () => {
        const stocks = [{ symbol: 'NVDA' }, { symbol: 'AMD' }];
        saveToLocalStorage(stocks);
        expect(loadFromLocalStorage()).toEqual(['NVDA', 'AMD']);
    });

    test('returns an empty array after saving an empty list', () => {
        saveToLocalStorage([]);
        expect(loadFromLocalStorage()).toEqual([]);
    });
});
