/**
 * MACD Indicator Demo
 *
 * This demo shows how to use the MACD indicator with real-world scenarios
 */

const { calculateMACD, calculateEMA, getMACDRecommendation } = require('../src/indicators/macd');

// ANSI colors for better visualization
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m'
};

/**
 * Format number with color based on value
 */
function formatNumber(num, decimals = 2) {
    return num.toFixed(decimals);
}

/**
 * Get color for signal
 */
function getSignalColor(signal) {
    const colorMap = {
        'BULLISH_CROSSOVER': colors.green,
        'BULLISH': colors.cyan,
        'NEUTRAL': colors.yellow,
        'BEARISH': colors.magenta,
        'BEARISH_CROSSOVER': colors.red
    };
    return colorMap[signal] || colors.reset;
}

/**
 * Demo 1: Bitcoin price trend analysis
 */
function demoBitcoinTrend() {
    console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║          Demo 1: Bitcoin Price Trend Analysis             ║${colors.reset}`);
    console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════╝${colors.reset}\n`);

    // Simulated Bitcoin prices (uptrend → correction → recovery)
    const btcPrices = [
        70000, 71000, 72000, 73000, 74000, 75000, 76000, 77000, 78000, 79000,
        80000, 81000, 82000, 83000, 84000, 85000, 84500, 84000, 83500, 83000,
        82500, 82000, 81500, 81000, 80500, 80000, 79500, 79000, 78500, 78000,
        78500, 79000, 79500, 80000, 80500, 81000, 81500, 82000, 82500, 83000,
        83500, 84000, 84500, 85000, 85500, 86000, 86500, 87000, 87500, 88000
    ];

    const result = calculateMACD(btcPrices);
    const recommendation = getMACDRecommendation(result);

    console.log(`${colors.blue}Price Analysis:${colors.reset}`);
    console.log(`  Starting Price: $${btcPrices[0].toLocaleString()}`);
    console.log(`  Current Price:  $${btcPrices[btcPrices.length - 1].toLocaleString()}`);
    console.log(`  Change: +${((btcPrices[btcPrices.length - 1] - btcPrices[0]) / btcPrices[0] * 100).toFixed(2)}%`);

    console.log(`\n${colors.blue}MACD Indicators:${colors.reset}`);
    console.log(`  MACD Line:      ${formatNumber(result.current.macd)}`);
    console.log(`  Signal Line:    ${formatNumber(result.current.signal)}`);
    console.log(`  Histogram:      ${formatNumber(result.current.histogram)}`);

    const signalColor = getSignalColor(result.signal);
    console.log(`\n${colors.blue}Signal:${colors.reset} ${signalColor}${result.signal}${colors.reset}`);

    console.log(`\n${colors.blue}Trading Recommendation:${colors.reset}`);
    console.log(`  Action:      ${recommendation.action}`);
    console.log(`  Confidence:  ${recommendation.confidence}`);
    console.log(`  Reasoning:   ${recommendation.reasoning}`);

    // Show recent histogram trend
    console.log(`\n${colors.blue}Recent Histogram Trend:${colors.reset}`);
    const recentHist = result.histogram.slice(-10);
    const histBar = recentHist.map(h => {
        if (h > 0) return `${colors.green}▲${colors.reset}`;
        if (h < 0) return `${colors.red}▼${colors.reset}`;
        return `${colors.yellow}●${colors.reset}`;
    }).join(' ');
    console.log(`  ${histBar}`);
    console.log(`  Values: ${recentHist.map(h => formatNumber(h)).join(', ')}`);
}

/**
 * Demo 2: Detecting Golden Cross
 */
function demoGoldenCross() {
    console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║          Demo 2: Golden Cross Detection                   ║${colors.reset}`);
    console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════╝${colors.reset}\n`);

    // Simulate downtrend followed by strong reversal
    const downtrend = Array(30).fill(0).map((_, i) => 80000 - i * 200);
    const uptrend = Array(20).fill(0).map((_, i) => 74000 + i * 400);
    const prices = [...downtrend, ...uptrend];

    const result = calculateMACD(prices);

    console.log(`${colors.blue}Scenario:${colors.reset} Market reversal from downtrend to uptrend`);
    console.log(`  Lowest Price:  $${Math.min(...prices).toLocaleString()}`);
    console.log(`  Current Price: $${prices[prices.length - 1].toLocaleString()}`);
    console.log(`  Recovery: +${((prices[prices.length - 1] - Math.min(...prices)) / Math.min(...prices) * 100).toFixed(2)}%`);

    const signalColor = getSignalColor(result.signal);
    console.log(`\n${colors.blue}MACD Signal:${colors.reset} ${signalColor}${result.signal}${colors.reset}`);
    console.log(`  Histogram: ${formatNumber(result.current.histogram)}`);

    if (result.signal === 'BULLISH_CROSSOVER') {
        console.log(`\n${colors.green}🎯 GOLDEN CROSS DETECTED!${colors.reset}`);
        console.log(`   This is a strong buy signal indicating trend reversal.`);
    } else if (result.signal === 'BULLISH') {
        console.log(`\n${colors.cyan}📈 BULLISH MOMENTUM${colors.reset}`);
        console.log(`   Uptrend is in progress.`);
    }
}

/**
 * Demo 3: Detecting Dead Cross
 */
function demoDeadCross() {
    console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║          Demo 3: Dead Cross Detection                     ║${colors.reset}`);
    console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════╝${colors.reset}\n`);

    // Simulate uptrend followed by strong reversal
    const uptrend = Array(30).fill(0).map((_, i) => 70000 + i * 200);
    const downtrend = Array(20).fill(0).map((_, i) => 76000 - i * 400);
    const prices = [...uptrend, ...downtrend];

    const result = calculateMACD(prices);

    console.log(`${colors.blue}Scenario:${colors.reset} Market reversal from uptrend to downtrend`);
    console.log(`  Highest Price: $${Math.max(...prices).toLocaleString()}`);
    console.log(`  Current Price: $${prices[prices.length - 1].toLocaleString()}`);
    console.log(`  Decline: ${((prices[prices.length - 1] - Math.max(...prices)) / Math.max(...prices) * 100).toFixed(2)}%`);

    const signalColor = getSignalColor(result.signal);
    console.log(`\n${colors.blue}MACD Signal:${colors.reset} ${signalColor}${result.signal}${colors.reset}`);
    console.log(`  Histogram: ${formatNumber(result.current.histogram)}`);

    if (result.signal === 'BEARISH_CROSSOVER') {
        console.log(`\n${colors.red}⚠️  DEAD CROSS DETECTED!${colors.reset}`);
        console.log(`   This is a strong sell signal indicating trend reversal.`);
    } else if (result.signal === 'BEARISH') {
        console.log(`\n${colors.magenta}📉 BEARISH MOMENTUM${colors.reset}`);
        console.log(`   Downtrend is in progress.`);
    }
}

/**
 * Demo 4: Custom parameters comparison
 */
function demoCustomParameters() {
    console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║          Demo 4: Custom Parameters Comparison             ║${colors.reset}`);
    console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════╝${colors.reset}\n`);

    const prices = Array(60).fill(0).map((_, i) => 75000 + Math.sin(i / 5) * 3000 + i * 50);

    console.log(`${colors.blue}Testing different MACD configurations:${colors.reset}\n`);

    // Standard MACD (12, 26, 9)
    const standard = calculateMACD(prices, 12, 26, 9);
    console.log(`Standard MACD (12, 26, 9):`);
    console.log(`  Signal: ${getSignalColor(standard.signal)}${standard.signal}${colors.reset}`);
    console.log(`  Histogram: ${formatNumber(standard.current.histogram)}`);

    // Fast MACD (8, 17, 5) - More responsive
    const fast = calculateMACD(prices, 8, 17, 5);
    console.log(`\nFast MACD (8, 17, 5) - More responsive:`);
    console.log(`  Signal: ${getSignalColor(fast.signal)}${fast.signal}${colors.reset}`);
    console.log(`  Histogram: ${formatNumber(fast.current.histogram)}`);

    // Slow MACD (19, 39, 9) - Less noise
    const slow = calculateMACD(prices, 19, 39, 9);
    console.log(`\nSlow MACD (19, 39, 9) - Less noise:`);
    console.log(`  Signal: ${getSignalColor(slow.signal)}${slow.signal}${colors.reset}`);
    console.log(`  Histogram: ${formatNumber(slow.current.histogram)}`);

    console.log(`\n${colors.yellow}Note:${colors.reset} Fast MACD reacts quickly but may give false signals.`);
    console.log(`      Slow MACD is more stable but slower to react.`);
}

/**
 * Demo 5: Real-time monitoring simulation
 */
function demoRealTimeMonitoring() {
    console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║          Demo 5: Real-time Monitoring Simulation          ║${colors.reset}`);
    console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════╝${colors.reset}\n`);

    let prices = Array(50).fill(0).map((_, i) => 80000 + i * 100);

    console.log(`${colors.blue}Simulating 10 price updates...${colors.reset}\n`);

    for (let i = 0; i < 10; i++) {
        // Add new price with some randomness
        const newPrice = prices[prices.length - 1] + (Math.random() - 0.5) * 1000;
        prices.push(newPrice);

        const result = calculateMACD(prices);
        const signalColor = getSignalColor(result.signal);

        console.log(`Update ${i + 1}: $${formatNumber(newPrice, 0).padStart(6)} | ` +
                    `MACD: ${formatNumber(result.current.macd).padStart(8)} | ` +
                    `Signal: ${signalColor}${result.signal.padEnd(18)}${colors.reset} | ` +
                    `Hist: ${formatNumber(result.current.histogram).padStart(8)}`);
    }
}

/**
 * Run all demos
 */
function runAllDemos() {
    console.log(`${colors.yellow}════════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.yellow}         MACD Indicator - Interactive Demonstrations        ${colors.reset}`);
    console.log(`${colors.yellow}════════════════════════════════════════════════════════════${colors.reset}`);

    demoBitcoinTrend();
    demoGoldenCross();
    demoDeadCross();
    demoCustomParameters();
    demoRealTimeMonitoring();

    console.log(`\n${colors.yellow}════════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.green}✓ All demonstrations completed successfully!${colors.reset}`);
    console.log(`${colors.yellow}════════════════════════════════════════════════════════════${colors.reset}\n`);
}

// Run demos
if (require.main === module) {
    runAllDemos();
}

module.exports = { runAllDemos };
