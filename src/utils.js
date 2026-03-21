/**
 * Shared constants and pure utility functions extracted from index.html.
 * Keeping these in a separate module makes them independently testable.
 */

const POPULAR_STOCKS = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corporation' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' },
    { symbol: 'META', name: 'Meta Platforms Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation' },
    { symbol: 'JPM', name: 'JPMorgan Chase & Co.' },
    { symbol: 'V', name: 'Visa Inc.' },
    { symbol: 'JNJ', name: 'Johnson & Johnson' },
    { symbol: 'WMT', name: 'Walmart Inc.' },
    { symbol: 'PG', name: 'Procter & Gamble Co.' },
    { symbol: 'MA', name: 'Mastercard Inc.' },
    { symbol: 'UNH', name: 'UnitedHealth Group Inc.' },
    { symbol: 'HD', name: 'Home Depot Inc.' },
    { symbol: 'DIS', name: 'Walt Disney Co.' },
    { symbol: 'PYPL', name: 'PayPal Holdings Inc.' },
    { symbol: 'NFLX', name: 'Netflix Inc.' },
    { symbol: 'ADBE', name: 'Adobe Inc.' },
    { symbol: 'CRM', name: 'Salesforce Inc.' },
    { symbol: 'INTC', name: 'Intel Corporation' },
    { symbol: 'AMD', name: 'Advanced Micro Devices' },
    { symbol: 'CSCO', name: 'Cisco Systems Inc.' },
    { symbol: 'PEP', name: 'PepsiCo Inc.' },
    { symbol: 'KO', name: 'Coca-Cola Co.' },
    { symbol: 'NKE', name: 'Nike Inc.' },
    { symbol: 'MCD', name: "McDonald's Corp." },
    { symbol: 'BA', name: 'Boeing Co.' },
    { symbol: 'IBM', name: 'IBM Corporation' },
    { symbol: 'ORCL', name: 'Oracle Corporation' },
    { symbol: 'NOVO-B.CO', name: 'Novo Nordisk A/S' },
    { symbol: 'CARL-B.CO', name: 'Carlsberg A/S' },
    { symbol: 'MAERSK-B.CO', name: 'A.P. Møller - Mærsk' },
    { symbol: 'DSV.CO', name: 'DSV A/S' },
    { symbol: 'VWS.CO', name: 'Vestas Wind Systems' },
];

/**
 * Formats a number using the Danish locale.
 * Returns 'N/A' for null/undefined values.
 */
function formatNumber(num, decimals = 2) {
    if (num === null || num === undefined) return 'N/A';
    return num.toLocaleString('da-DK', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
}

/**
 * Formats large numbers into human-readable strings with T/B/M suffixes.
 * Returns 'N/A' for null/undefined values.
 */
function formatLargeNumber(num) {
    if (num === null || num === undefined) return 'N/A';
    if (num >= 1e12) return (num / 1e12).toFixed(2) + ' T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + ' B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + ' M';
    return num.toLocaleString('da-DK');
}

/**
 * Filters historical price data to the requested time period.
 * Falls back to the last 7 data points if the filtered result is empty.
 */
function filterDataByPeriod(historicalData, period) {
    if (!historicalData || historicalData.length === 0) return historicalData;

    const today = new Date();
    let filteredData;

    if (period === 'ytd') {
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        filteredData = historicalData.filter(d => new Date(d.date) >= startOfYear);
    } else {
        const days = parseInt(period);
        const cutoffDate = new Date(today);
        cutoffDate.setDate(cutoffDate.getDate() - days);
        filteredData = historicalData.filter(d => new Date(d.date) >= cutoffDate);
    }

    return filteredData.length > 0 ? filteredData : historicalData.slice(-7);
}

/**
 * Returns up to 8 stocks from POPULAR_STOCKS whose symbol or name matches
 * the given query (case-insensitive).
 */
function filterStocks(query) {
    const normalizedQuery = query.toLowerCase();
    return POPULAR_STOCKS.filter(
        stock =>
            stock.symbol.toLowerCase().includes(normalizedQuery) ||
            stock.name.toLowerCase().includes(normalizedQuery)
    ).slice(0, 8);
}

/**
 * Generates realistic mock stock data for a given symbol.
 * Used as a fallback when the Alpha Vantage API is unavailable.
 */
function generateDemoData(symbol) {
    const basePrice = 100 + Math.random() * 400;
    const change = (Math.random() - 0.5) * 10;
    const changePercent = (change / basePrice) * 100;

    const historicalData = [];
    let price = basePrice * 0.8;
    const today = new Date();

    for (let i = 365; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        price = price * (1 + (Math.random() - 0.48) * 0.03);
        historicalData.push({
            date: date.toISOString().split('T')[0],
            close: price,
        });
    }

    return {
        symbol: symbol,
        name: POPULAR_STOCKS.find(s => s.symbol === symbol)?.name || symbol,
        price: basePrice,
        change: change,
        changePercent: changePercent,
        high: basePrice * 1.02,
        low: basePrice * 0.98,
        open: basePrice - change * 0.5,
        volume: Math.floor(Math.random() * 50000000) + 1000000,
        marketCap: Math.floor(basePrice * (Math.random() * 5 + 1) * 1000000000),
        historicalData: historicalData,
    };
}

/**
 * Persists the list of tracked stock symbols to localStorage.
 */
function saveToLocalStorage(trackedStocks) {
    const symbols = trackedStocks.map(s => s.symbol);
    localStorage.setItem('trackedStocks', JSON.stringify(symbols));
}

/**
 * Loads the list of tracked stock symbols from localStorage.
 * Returns an empty array when nothing is stored or the value is invalid.
 */
function loadFromLocalStorage() {
    try {
        const saved = localStorage.getItem('trackedStocks');
        if (!saved) return [];
        return JSON.parse(saved);
    } catch {
        return [];
    }
}

/**
 * Fetches live stock data from the Alpha Vantage API.
 * Falls back to generateDemoData() on any error or rate-limit response.
 */
async function fetchStockData(symbol, { apiKey, useDemoData = false } = {}) {
    if (useDemoData) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return generateDemoData(symbol);
    }

    try {
        const quoteResponse = await fetch(
            `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`
        );
        const quoteData = await quoteResponse.json();

        if (quoteData['Note'] || quoteData['Information']) {
            return generateDemoData(symbol);
        }

        const historyResponse = await fetch(
            `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=full&apikey=${apiKey}`
        );
        const historyData = await historyResponse.json();

        if (historyData['Note'] || historyData['Information']) {
            return generateDemoData(symbol);
        }

        if (
            quoteData['Global Quote'] &&
            Object.keys(quoteData['Global Quote']).length > 0 &&
            historyData['Time Series (Daily)']
        ) {
            const quote = quoteData['Global Quote'];
            const timeSeries = historyData['Time Series (Daily)'];

            const historicalData = Object.entries(timeSeries)
                .slice(0, 365)
                .map(([date, values]) => ({
                    date: date,
                    close: parseFloat(values['4. close']),
                }))
                .reverse();

            return {
                symbol: symbol,
                name: POPULAR_STOCKS.find(s => s.symbol === symbol)?.name || symbol,
                price: parseFloat(quote['05. price']),
                change: parseFloat(quote['09. change']),
                changePercent: parseFloat(
                    quote['10. change percent']?.replace('%', '') || 0
                ),
                high: parseFloat(quote['03. high']),
                low: parseFloat(quote['04. low']),
                open: parseFloat(quote['02. open']),
                volume: parseInt(quote['06. volume']),
                marketCap: null,
                historicalData: historicalData,
            };
        } else {
            return generateDemoData(symbol);
        }
    } catch {
        return generateDemoData(symbol);
    }
}

module.exports = {
    POPULAR_STOCKS,
    formatNumber,
    formatLargeNumber,
    filterDataByPeriod,
    filterStocks,
    generateDemoData,
    saveToLocalStorage,
    loadFromLocalStorage,
    fetchStockData,
};
