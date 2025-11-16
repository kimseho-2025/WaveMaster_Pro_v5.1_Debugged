# WaveMaster Pro v5.1 - MACD Indicator

Advanced cryptocurrency trading indicator implementation with MACD (Moving Average Convergence Divergence) analysis.

## Overview

This project implements a robust MACD indicator for technical analysis of cryptocurrency and financial markets. The MACD is one of the most popular and reliable indicators for identifying trend reversals and momentum shifts.

## Features

- **Complete MACD Calculation**: MACD Line, Signal Line, and Histogram
- **Crossover Detection**: Automatic Golden Cross and Dead Cross identification
- **Flexible Parameters**: Customizable fast, slow, and signal periods
- **Trading Signals**: Automated buy/sell recommendations with confidence levels
- **Comprehensive Testing**: Full test suite with edge cases and validation
- **Clean API**: Simple, well-documented functions
- **Zero Dependencies**: Pure JavaScript implementation

## Installation

```bash
git clone https://github.com/kimseho-2025/WaveMaster_Pro_v5.1_Debugged.git
cd WaveMaster_Pro_v5.1_Debugged
```

## Usage

### Basic Usage

```javascript
const { calculateMACD, getMACDRecommendation } = require('./src/indicators/macd');

// Your price data (closing prices)
const prices = [70000, 71000, 72000, /* ... */];

// Calculate MACD with default parameters (12, 26, 9)
const result = calculateMACD(prices);

console.log('MACD Line:', result.current.macd);
console.log('Signal Line:', result.current.signal);
console.log('Histogram:', result.current.histogram);
console.log('Signal:', result.signal); // BULLISH, BEARISH, BULLISH_CROSSOVER, etc.

// Get trading recommendation
const recommendation = getMACDRecommendation(result);
console.log('Action:', recommendation.action);
console.log('Confidence:', recommendation.confidence);
```

### Custom Parameters

```javascript
// Fast MACD for day trading (more responsive)
const fastMACD = calculateMACD(prices, 8, 17, 5);

// Slow MACD for long-term trends (less noise)
const slowMACD = calculateMACD(prices, 19, 39, 9);
```

## MACD Components

### 1. MACD Line
- Fast EMA (12) - Slow EMA (26)
- Shows momentum direction and strength

### 2. Signal Line
- 9-period EMA of MACD Line
- Trigger line for buy/sell signals

### 3. Histogram
- MACD Line - Signal Line
- Visualizes convergence/divergence

## Signal Interpretation

| Signal | Meaning | Action |
|--------|---------|--------|
| `BULLISH_CROSSOVER` | Golden Cross - MACD crosses above Signal | Strong Buy |
| `BEARISH_CROSSOVER` | Dead Cross - MACD crosses below Signal | Strong Sell |
| `BULLISH` | MACD above Signal | Buy/Hold |
| `BEARISH` | MACD below Signal | Sell/Hold |
| `NEUTRAL` | No clear signal | Wait |

## Testing

Run the comprehensive test suite:

```bash
npm test
```

The test suite includes:
- ✓ EMA calculation accuracy
- ✓ MACD calculation with various parameters
- ✓ Crossover detection (Golden Cross / Dead Cross)
- ✓ Error handling and input validation
- ✓ Edge cases (minimum data, flat prices, large numbers)
- ✓ Mathematical accuracy verification
- ✓ Trading recommendation logic

## Examples

Run interactive demonstrations:

```bash
npm run demo
```

Demonstrations include:
1. Bitcoin price trend analysis
2. Golden Cross detection
3. Dead Cross detection
4. Custom parameters comparison
5. Real-time monitoring simulation

## API Reference

### `calculateMACD(prices, fastPeriod, slowPeriod, signalPeriod)`

Calculate MACD indicator values.

**Parameters:**
- `prices` (Array<number>): Closing price data (minimum 35 points for default params)
- `fastPeriod` (number, optional): Fast EMA period (default: 12)
- `slowPeriod` (number, optional): Slow EMA period (default: 26)
- `signalPeriod` (number, optional): Signal line EMA period (default: 9)

**Returns:** Object containing:
- `macdLine`: Array of MACD values
- `signalLine`: Array of Signal values
- `histogram`: Array of Histogram values
- `current`: Current values (macd, signal, histogram)
- `signal`: Trading signal string
- `parameters`: Parameters used
- `metadata`: Calculation metadata

**Throws:** Error if invalid input or insufficient data

### `calculateEMA(prices, period)`

Calculate Exponential Moving Average.

**Parameters:**
- `prices` (Array<number>): Price data
- `period` (number): EMA period

**Returns:** Array<number> - EMA values

### `getMACDRecommendation(macdResult)`

Get trading recommendation based on MACD analysis.

**Parameters:**
- `macdResult` (Object): Result from calculateMACD()

**Returns:** Object containing:
- `action`: Trading action (STRONG_BUY, BUY, HOLD, SELL, STRONG_SELL)
- `confidence`: Confidence level (HIGH, MEDIUM, LOW)
- `description`: Signal description
- `reasoning`: Explanation of recommendation
- `values`: Current MACD values
- `timestamp`: ISO timestamp

## Project Structure

```
WaveMaster_Pro_v5.1_Debugged/
├── src/
│   └── indicators/
│       └── macd.js          # MACD indicator implementation
├── tests/
│   └── macd.test.js         # Comprehensive test suite
├── examples/
│   └── demo.js              # Interactive demonstrations
├── package.json             # Project configuration
└── README.md               # This file
```

## Requirements

- Node.js >= 12.0.0
- No external dependencies

## Technical Details

### EMA Calculation
```
Multiplier = 2 / (Period + 1)
EMA = (Current Price × Multiplier) + (Previous EMA × (1 - Multiplier))
```

### MACD Calculation
```
MACD Line = Fast EMA - Slow EMA
Signal Line = EMA of MACD Line
Histogram = MACD Line - Signal Line
```

## Best Practices

1. **Minimum Data**: Ensure at least 35 data points (for default 12/26/9 parameters)
2. **Data Quality**: Use clean, validated price data
3. **Confirm Signals**: Use MACD with other indicators for confirmation
4. **Risk Management**: Always use proper stop-loss and position sizing
5. **Backtesting**: Test strategies on historical data before live trading

## Contributing

Contributions are welcome! Please ensure:
- All tests pass (`npm test`)
- Code follows existing style
- New features include tests
- Documentation is updated

## License

MIT License - See LICENSE file for details

## Disclaimer

This software is for educational and research purposes only. Trading cryptocurrencies carries risk. Always do your own research and consult with financial advisors before making investment decisions.

---

**WaveMaster Pro v5.1** - Professional-grade technical analysis tools