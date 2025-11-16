/**
 * MACD (Moving Average Convergence Divergence) Indicator
 *
 * Purpose: Identifies trend reversals and momentum
 * Components: MACD Line, Signal Line, Histogram
 *
 * Parameters:
 * - fast: Short-term EMA (typically 12)
 * - slow: Long-term EMA (typically 26)
 * - signal: Signal line EMA (typically 9)
 *
 * Interpretation:
 * - MACD > Signal: Bullish signal
 * - MACD < Signal: Bearish signal
 * - Histogram > 0: Bullish momentum
 * - Histogram < 0: Bearish momentum
 */

/**
 * Calculate Exponential Moving Average (EMA)
 *
 * Formula: EMA = (Current Price × Multiplier) + (Previous EMA × (1 - Multiplier))
 * Multiplier = 2 / (Period + 1)
 *
 * @param {number[]} prices - Array of price data
 * @param {number} period - EMA period
 * @returns {number[]} Array of EMA values
 * @throws {Error} If insufficient data or invalid input
 */
function calculateEMA(prices, period) {
    if (!Array.isArray(prices)) {
        throw new Error('EMA: prices must be an array');
    }

    if (prices.length < period) {
        throw new Error(`EMA: need at least ${period} data points, got ${prices.length}`);
    }

    if (!Number.isInteger(period) || period <= 0) {
        throw new Error(`EMA: period must be a positive integer, got ${period}`);
    }

    const emaValues = [];
    const multiplier = 2 / (period + 1);

    // First EMA is a Simple Moving Average (SMA)
    let ema = prices.slice(0, period).reduce((sum, price) => sum + price, 0) / period;
    emaValues.push(ema);

    // Calculate remaining EMAs
    for (let i = period; i < prices.length; i++) {
        ema = (prices[i] * multiplier) + (ema * (1 - multiplier));
        emaValues.push(ema);
    }

    return emaValues;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 *
 * @param {number[]} prices - Array of closing prices
 * @param {number} [fastPeriod=12] - Fast EMA period
 * @param {number} [slowPeriod=26] - Slow EMA period
 * @param {number} [signalPeriod=9] - Signal line EMA period
 * @returns {Object} MACD calculation results
 * @throws {Error} If invalid input or insufficient data
 */
function calculateMACD(prices, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
    // Input validation
    if (!Array.isArray(prices)) {
        throw new Error('MACD: prices must be an array');
    }

    const minLength = slowPeriod + signalPeriod;
    if (prices.length < minLength) {
        throw new Error(
            `MACD: need at least ${minLength} data points (slow: ${slowPeriod} + signal: ${signalPeriod}), got ${prices.length}`
        );
    }

    // Validate period parameters
    if (!Number.isInteger(fastPeriod) || fastPeriod <= 0) {
        throw new Error(`MACD: fastPeriod must be a positive integer, got ${fastPeriod}`);
    }
    if (!Number.isInteger(slowPeriod) || slowPeriod <= 0) {
        throw new Error(`MACD: slowPeriod must be a positive integer, got ${slowPeriod}`);
    }
    if (!Number.isInteger(signalPeriod) || signalPeriod <= 0) {
        throw new Error(`MACD: signalPeriod must be a positive integer, got ${signalPeriod}`);
    }
    if (fastPeriod >= slowPeriod) {
        throw new Error(`MACD: fastPeriod (${fastPeriod}) must be less than slowPeriod (${slowPeriod})`);
    }

    // Validate price data
    const validPrices = prices.filter(p =>
        typeof p === 'number' && !isNaN(p) && isFinite(p) && p > 0
    );

    if (validPrices.length !== prices.length) {
        throw new Error('MACD: invalid price data detected (must be positive numbers)');
    }

    // Calculate EMAs
    const fastEMA = calculateEMA(prices, fastPeriod);
    const slowEMA = calculateEMA(prices, slowPeriod);

    // Calculate MACD Line (Fast EMA - Slow EMA)
    const macdLine = [];
    const offset = slowPeriod - fastPeriod;

    for (let i = 0; i < slowEMA.length; i++) {
        macdLine.push(fastEMA[i + offset] - slowEMA[i]);
    }

    // Calculate Signal Line (EMA of MACD Line)
    const signalLine = calculateEMA(macdLine, signalPeriod);

    // Calculate Histogram (MACD - Signal)
    const histogram = [];
    const signalOffset = macdLine.length - signalLine.length;

    for (let i = 0; i < signalLine.length; i++) {
        histogram.push(macdLine[i + signalOffset] - signalLine[i]);
    }

    // Get current values
    const current = {
        macd: macdLine[macdLine.length - 1],
        signal: signalLine[signalLine.length - 1],
        histogram: histogram[histogram.length - 1]
    };

    // Determine signal
    let signal = 'NEUTRAL';

    if (histogram.length >= 2) {
        const currentHist = histogram[histogram.length - 1];
        const previousHist = histogram[histogram.length - 2];

        // Golden Cross: Histogram crosses above zero
        if (currentHist > 0 && previousHist <= 0) {
            signal = 'BULLISH_CROSSOVER';
        }
        // Dead Cross: Histogram crosses below zero
        else if (currentHist < 0 && previousHist >= 0) {
            signal = 'BEARISH_CROSSOVER';
        }
        // Bullish: Histogram is positive
        else if (currentHist > 0) {
            signal = 'BULLISH';
        }
        // Bearish: Histogram is negative
        else if (currentHist < 0) {
            signal = 'BEARISH';
        }
    }

    return {
        macdLine: macdLine,
        signalLine: signalLine,
        histogram: histogram,
        current: current,
        signal: signal,
        parameters: {
            fast: fastPeriod,
            slow: slowPeriod,
            signal: signalPeriod
        },
        // Include data alignment info
        metadata: {
            totalPrices: prices.length,
            macdLineLength: macdLine.length,
            signalLineLength: signalLine.length,
            histogramLength: histogram.length,
            fastEMAOffset: fastPeriod - 1,
            slowEMAOffset: slowPeriod - 1,
            signalEMAOffset: signalPeriod - 1
        }
    };
}

/**
 * Get trading recommendation based on MACD signal
 *
 * @param {Object} macdResult - Result from calculateMACD
 * @returns {Object} Trading recommendation
 */
function getMACDRecommendation(macdResult) {
    const { signal, current } = macdResult;

    const recommendations = {
        'BULLISH_CROSSOVER': {
            action: 'STRONG_BUY',
            confidence: 'HIGH',
            description: 'MACD crossed above signal line (Golden Cross)',
            reasoning: 'Strong bullish momentum beginning'
        },
        'BEARISH_CROSSOVER': {
            action: 'STRONG_SELL',
            confidence: 'HIGH',
            description: 'MACD crossed below signal line (Dead Cross)',
            reasoning: 'Strong bearish momentum beginning'
        },
        'BULLISH': {
            action: 'BUY',
            confidence: 'MEDIUM',
            description: 'MACD above signal line',
            reasoning: 'Ongoing bullish momentum'
        },
        'BEARISH': {
            action: 'SELL',
            confidence: 'MEDIUM',
            description: 'MACD below signal line',
            reasoning: 'Ongoing bearish momentum'
        },
        'NEUTRAL': {
            action: 'HOLD',
            confidence: 'LOW',
            description: 'No clear MACD signal',
            reasoning: 'Wait for clearer trend'
        }
    };

    return {
        ...recommendations[signal],
        values: current,
        timestamp: new Date().toISOString()
    };
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculateMACD,
        calculateEMA,
        getMACDRecommendation
    };
}
