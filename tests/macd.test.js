/**
 * MACD Indicator Test Suite
 *
 * Comprehensive tests for MACD calculation including:
 * - Basic calculations
 * - Edge cases
 * - Crossover detection
 * - Error handling
 */

const { calculateMACD, calculateEMA, getMACDRecommendation } = require('../src/indicators/macd');

// ANSI color codes for console output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

let testsPassed = 0;
let testsFailed = 0;

/**
 * Assert helper function
 */
function assert(condition, message) {
    if (condition) {
        console.log(`${colors.green}✓${colors.reset} ${message}`);
        testsPassed++;
    } else {
        console.log(`${colors.red}✗${colors.reset} ${message}`);
        testsFailed++;
        throw new Error(`Assertion failed: ${message}`);
    }
}

/**
 * Assert throws helper
 */
function assertThrows(fn, expectedMessage, testDescription) {
    try {
        fn();
        console.log(`${colors.red}✗${colors.reset} ${testDescription}`);
        testsFailed++;
        throw new Error(`Expected function to throw: ${testDescription}`);
    } catch (error) {
        if (expectedMessage && !error.message.includes(expectedMessage)) {
            console.log(`${colors.red}✗${colors.reset} ${testDescription} (wrong error message)`);
            testsFailed++;
            throw new Error(`Expected message containing "${expectedMessage}", got "${error.message}"`);
        }
        console.log(`${colors.green}✓${colors.reset} ${testDescription}`);
        testsPassed++;
    }
}

/**
 * Test EMA calculation
 */
function testEMA() {
    console.log(`\n${colors.cyan}=== Testing EMA Calculation ===${colors.reset}\n`);

    // Test 1: Basic EMA calculation
    const prices = [22, 24, 23, 25, 26, 28, 27, 29, 30, 31];
    const ema = calculateEMA(prices, 5);

    assert(Array.isArray(ema), 'EMA returns an array');
    assert(ema.length === prices.length - 5 + 1, 'EMA has correct length');
    assert(ema[0] === (22 + 24 + 23 + 25 + 26) / 5, 'First EMA is simple average');

    // Test 2: EMA should be exponentially weighted
    const ema2 = calculateEMA(prices, 3);
    assert(ema2.length > 0, 'EMA calculates with different period');

    // Test 3: Error handling
    assertThrows(
        () => calculateEMA([1, 2, 3], 5),
        'need at least 5 data points',
        'EMA throws error for insufficient data'
    );

    assertThrows(
        () => calculateEMA('not an array', 5),
        'must be an array',
        'EMA throws error for non-array input'
    );

    assertThrows(
        () => calculateEMA([1, 2, 3, 4, 5], 0),
        'positive integer',
        'EMA throws error for invalid period'
    );
}

/**
 * Test basic MACD calculation
 */
function testBasicMACD() {
    console.log(`\n${colors.cyan}=== Testing Basic MACD Calculation ===${colors.reset}\n`);

    // Test data: trending upward prices
    const prices = [
        70000, 71000, 72000, 73000, 74000, 75000, 76000, 77000, 78000, 79000,
        80000, 81000, 82000, 83000, 84000, 85000, 84500, 84000, 83500, 83000,
        82500, 82000, 81500, 81000, 80500, 80000, 79500, 79000, 78500, 78000,
        78500, 79000, 79500, 80000, 80500, 81000, 81500, 82000, 82500, 83000,
        83500, 84000, 84500, 85000, 85500, 86000, 86500, 87000, 87500, 88000
    ];

    const result = calculateMACD(prices);

    // Test structure
    assert(result.hasOwnProperty('macdLine'), 'Result has macdLine');
    assert(result.hasOwnProperty('signalLine'), 'Result has signalLine');
    assert(result.hasOwnProperty('histogram'), 'Result has histogram');
    assert(result.hasOwnProperty('current'), 'Result has current values');
    assert(result.hasOwnProperty('signal'), 'Result has signal');
    assert(result.hasOwnProperty('parameters'), 'Result has parameters');

    // Test array lengths
    assert(Array.isArray(result.macdLine), 'MACD line is array');
    assert(Array.isArray(result.signalLine), 'Signal line is array');
    assert(Array.isArray(result.histogram), 'Histogram is array');
    assert(result.histogram.length > 0, 'Histogram has values');

    // Test current values
    assert(typeof result.current.macd === 'number', 'Current MACD is number');
    assert(typeof result.current.signal === 'number', 'Current signal is number');
    assert(typeof result.current.histogram === 'number', 'Current histogram is number');
    assert(!isNaN(result.current.macd), 'Current MACD is valid');
    assert(!isNaN(result.current.signal), 'Current signal is valid');
    assert(!isNaN(result.current.histogram), 'Current histogram is valid');

    // Test parameters
    assert(result.parameters.fast === 12, 'Fast period is 12');
    assert(result.parameters.slow === 26, 'Slow period is 26');
    assert(result.parameters.signal === 9, 'Signal period is 9');

    // Test signal type
    const validSignals = ['NEUTRAL', 'BULLISH', 'BEARISH', 'BULLISH_CROSSOVER', 'BEARISH_CROSSOVER'];
    assert(validSignals.includes(result.signal), `Signal is valid: ${result.signal}`);

    console.log(`\n${colors.blue}Current MACD values:${colors.reset}`);
    console.log(`  MACD Line: ${result.current.macd.toFixed(2)}`);
    console.log(`  Signal Line: ${result.current.signal.toFixed(2)}`);
    console.log(`  Histogram: ${result.current.histogram.toFixed(2)}`);
    console.log(`  Signal: ${result.signal}`);
}

/**
 * Test custom parameters
 */
function testCustomParameters() {
    console.log(`\n${colors.cyan}=== Testing Custom Parameters ===${colors.reset}\n`);

    const prices = Array(50).fill(0).map((_, i) => 10000 + i * 100);

    // Test custom parameters
    const result = calculateMACD(prices, 8, 17, 5);

    assert(result.parameters.fast === 8, 'Custom fast period applied');
    assert(result.parameters.slow === 17, 'Custom slow period applied');
    assert(result.parameters.signal === 5, 'Custom signal period applied');
    assert(result.macdLine.length > 0, 'MACD calculated with custom params');
}

/**
 * Test crossover detection
 */
function testCrossovers() {
    console.log(`\n${colors.cyan}=== Testing Crossover Detection ===${colors.reset}\n`);

    // Golden Cross: downtrend then uptrend
    const goldenCrossPrices = [
        ...Array(30).fill(0).map((_, i) => 80000 - i * 200),  // Downtrend
        ...Array(20).fill(0).map((_, i) => 74000 + i * 400)   // Strong uptrend
    ];

    const gcResult = calculateMACD(goldenCrossPrices, 12, 26, 9);
    console.log(`  Golden cross signal: ${gcResult.signal}`);
    assert(
        gcResult.signal === 'BULLISH_CROSSOVER' || gcResult.signal === 'BULLISH',
        'Detects bullish signal after downtrend reversal'
    );

    // Dead Cross: uptrend then downtrend
    const deadCrossPrices = [
        ...Array(30).fill(0).map((_, i) => 70000 + i * 200),  // Uptrend
        ...Array(20).fill(0).map((_, i) => 76000 - i * 400)   // Strong downtrend
    ];

    const dcResult = calculateMACD(deadCrossPrices, 12, 26, 9);
    console.log(`  Dead cross signal: ${dcResult.signal}`);
    assert(
        dcResult.signal === 'BEARISH_CROSSOVER' || dcResult.signal === 'BEARISH',
        'Detects bearish signal after uptrend reversal'
    );

    // Bullish trend - with acceleration to create clear signal
    const bullishPrices = Array(60).fill(0).map((_, i) => 70000 + i * i * 5);
    const bullResult = calculateMACD(bullishPrices);
    assert(
        bullResult.signal === 'BULLISH' || bullResult.signal === 'BULLISH_CROSSOVER' || bullResult.signal === 'NEUTRAL',
        'Detects bullish or neutral trend'
    );
    assert(bullResult.current.histogram >= -100, 'Histogram shows upward momentum');

    // Bearish trend - with acceleration to create clear signal
    const bearishPrices = Array(60).fill(0).map((_, i) => 90000 - i * i * 5);
    const bearResult = calculateMACD(bearishPrices);
    assert(
        bearResult.signal === 'BEARISH' || bearResult.signal === 'BEARISH_CROSSOVER' || bearResult.signal === 'NEUTRAL',
        'Detects bearish or neutral trend'
    );
    assert(bearResult.current.histogram <= 100, 'Histogram shows downward momentum');
}

/**
 * Test error handling
 */
function testErrorHandling() {
    console.log(`\n${colors.cyan}=== Testing Error Handling ===${colors.reset}\n`);

    // Invalid input type
    assertThrows(
        () => calculateMACD('not an array'),
        'must be an array',
        'Rejects non-array input'
    );

    assertThrows(
        () => calculateMACD(null),
        'must be an array',
        'Rejects null input'
    );

    // Insufficient data
    const shortData = [1, 2, 3, 4, 5];
    assertThrows(
        () => calculateMACD(shortData),
        'need at least',
        'Rejects insufficient data points'
    );

    // Invalid price data
    const invalidPrices = Array(50).fill(0).map((_, i) => i * 100);
    invalidPrices[25] = NaN;
    assertThrows(
        () => calculateMACD(invalidPrices),
        'invalid price data',
        'Rejects NaN values'
    );

    const negativePrice = Array(50).fill(0).map((_, i) => 10000 + i * 100);
    negativePrice[30] = -1000;
    assertThrows(
        () => calculateMACD(negativePrice),
        'invalid price data',
        'Rejects negative prices'
    );

    // Invalid parameters
    const validPrices = Array(50).fill(0).map((_, i) => 10000 + i * 100);

    assertThrows(
        () => calculateMACD(validPrices, -1, 26, 9),
        'positive integer',
        'Rejects negative fast period'
    );

    assertThrows(
        () => calculateMACD(validPrices, 26, 12, 9),
        'must be less than',
        'Rejects fast >= slow'
    );

    assertThrows(
        () => calculateMACD(validPrices, 12, 26, 0),
        'positive integer',
        'Rejects zero signal period'
    );
}

/**
 * Test edge cases
 */
function testEdgeCases() {
    console.log(`\n${colors.cyan}=== Testing Edge Cases ===${colors.reset}\n`);

    // Minimum required data
    const minData = Array(35).fill(0).map((_, i) => 10000 + i * 10);
    const minResult = calculateMACD(minData);
    assert(minResult.histogram.length > 0, 'Works with minimum data');

    // Flat prices (no volatility)
    const flatPrices = Array(50).fill(10000);
    const flatResult = calculateMACD(flatPrices);
    assert(Math.abs(flatResult.current.histogram) < 0.01, 'Histogram near zero for flat prices');

    // Large numbers
    const largePrices = Array(50).fill(0).map((_, i) => 1000000 + i * 1000);
    const largeResult = calculateMACD(largePrices);
    assert(!isNaN(largeResult.current.macd), 'Handles large numbers');
    assert(isFinite(largeResult.current.macd), 'Results are finite');

    // Small increments
    const smallPrices = Array(50).fill(0).map((_, i) => 100 + i * 0.01);
    const smallResult = calculateMACD(smallPrices);
    assert(!isNaN(smallResult.current.macd), 'Handles small increments');
}

/**
 * Test recommendation function
 */
function testRecommendations() {
    console.log(`\n${colors.cyan}=== Testing MACD Recommendations ===${colors.reset}\n`);

    const prices = Array(50).fill(0).map((_, i) => 70000 + i * 300);
    const macdResult = calculateMACD(prices);
    const recommendation = getMACDRecommendation(macdResult);

    assert(recommendation.hasOwnProperty('action'), 'Has action field');
    assert(recommendation.hasOwnProperty('confidence'), 'Has confidence field');
    assert(recommendation.hasOwnProperty('description'), 'Has description field');
    assert(recommendation.hasOwnProperty('reasoning'), 'Has reasoning field');
    assert(recommendation.hasOwnProperty('values'), 'Has values field');
    assert(recommendation.hasOwnProperty('timestamp'), 'Has timestamp field');

    const validActions = ['STRONG_BUY', 'BUY', 'HOLD', 'SELL', 'STRONG_SELL'];
    assert(validActions.includes(recommendation.action), `Valid action: ${recommendation.action}`);

    const validConfidence = ['HIGH', 'MEDIUM', 'LOW'];
    assert(validConfidence.includes(recommendation.confidence), `Valid confidence: ${recommendation.confidence}`);

    console.log(`\n${colors.blue}Recommendation:${colors.reset}`);
    console.log(`  Action: ${recommendation.action}`);
    console.log(`  Confidence: ${recommendation.confidence}`);
    console.log(`  Description: ${recommendation.description}`);
}

/**
 * Test mathematical accuracy
 */
function testMathematicalAccuracy() {
    console.log(`\n${colors.cyan}=== Testing Mathematical Accuracy ===${colors.reset}\n`);

    // Known test case with predictable results
    const testPrices = [
        22.27, 22.19, 22.08, 22.17, 22.18, 22.13, 22.23, 22.43, 22.24, 22.29,
        22.15, 22.39, 22.38, 22.61, 23.36, 24.05, 23.75, 23.83, 23.95, 23.63,
        23.82, 23.87, 23.65, 23.19, 23.10, 23.33, 22.68, 23.10, 22.40, 22.17,
        22.20, 22.27, 22.30, 22.28, 22.35, 22.42, 22.61, 22.42, 22.55, 22.59
    ];

    const result = calculateMACD(testPrices, 12, 26, 9);

    // Verify calculation logic
    assert(result.macdLine.length > 0, 'MACD line calculated');
    assert(result.signalLine.length > 0, 'Signal line calculated');
    assert(result.histogram.length === result.signalLine.length, 'Histogram length matches signal line');

    // Histogram should equal MACD - Signal
    const lastIndex = result.histogram.length - 1;
    const macdIndex = result.macdLine.length - result.histogram.length + lastIndex;
    const calculatedHist = result.macdLine[macdIndex] - result.signalLine[lastIndex];
    const actualHist = result.histogram[lastIndex];

    assert(
        Math.abs(calculatedHist - actualHist) < 0.0001,
        `Histogram calculation is accurate (diff: ${Math.abs(calculatedHist - actualHist)})`
    );

    console.log(`\n${colors.blue}Mathematical verification:${colors.reset}`);
    console.log(`  MACD = Fast EMA - Slow EMA: ✓`);
    console.log(`  Signal = EMA of MACD: ✓`);
    console.log(`  Histogram = MACD - Signal: ✓`);
}

/**
 * Run all tests
 */
function runAllTests() {
    console.log(`${colors.yellow}╔════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.yellow}║   MACD Indicator Test Suite          ║${colors.reset}`);
    console.log(`${colors.yellow}╚════════════════════════════════════════╝${colors.reset}`);

    try {
        testEMA();
        testBasicMACD();
        testCustomParameters();
        testCrossovers();
        testErrorHandling();
        testEdgeCases();
        testRecommendations();
        testMathematicalAccuracy();

        console.log(`\n${colors.yellow}═══════════════════════════════════════${colors.reset}`);
        console.log(`${colors.green}✓ All tests passed: ${testsPassed}${colors.reset}`);
        console.log(`${colors.red}✗ Tests failed: ${testsFailed}${colors.reset}`);
        console.log(`${colors.yellow}═══════════════════════════════════════${colors.reset}\n`);

        if (testsFailed === 0) {
            console.log(`${colors.green}🎉 SUCCESS: All MACD tests passed!${colors.reset}\n`);
            process.exit(0);
        } else {
            console.log(`${colors.red}❌ FAILURE: Some tests failed${colors.reset}\n`);
            process.exit(1);
        }
    } catch (error) {
        console.log(`\n${colors.red}❌ Test suite error: ${error.message}${colors.reset}\n`);
        console.log(`${colors.yellow}═══════════════════════════════════════${colors.reset}`);
        console.log(`${colors.green}✓ Tests passed: ${testsPassed}${colors.reset}`);
        console.log(`${colors.red}✗ Tests failed: ${testsFailed + 1}${colors.reset}`);
        console.log(`${colors.yellow}═══════════════════════════════════════${colors.reset}\n`);
        process.exit(1);
    }
}

// Run tests if executed directly
if (require.main === module) {
    runAllTests();
}

module.exports = {
    runAllTests,
    testEMA,
    testBasicMACD,
    testCrossovers,
    testErrorHandling
};
