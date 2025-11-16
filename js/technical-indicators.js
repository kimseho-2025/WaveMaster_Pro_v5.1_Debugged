/**
 * WaveMaster Pro v5.1 - Technical Indicators Engine
 * 14개 기술적 지표 계산 엔진
 */

class TechnicalIndicators {
  constructor(data) {
    this.data = data; // Array of {date, close, open, high, low, volume}
    this.closes = data.map(d => d.close);
    this.highs = data.map(d => d.high);
    this.lows = data.map(d => d.low);
    this.volumes = data.map(d => d.volume);
  }

  /**
   * 1. RSI (Relative Strength Index) - 상대강도지수
   */
  calculateRSI(period = 14) {
    const changes = [];
    for (let i = 1; i < this.closes.length; i++) {
      changes.push(this.closes[i] - this.closes[i - 1]);
    }

    const gains = changes.map(c => c > 0 ? c : 0);
    const losses = changes.map(c => c < 0 ? Math.abs(c) : 0);

    const avgGain = this._sma(gains.slice(-period));
    const avgLoss = this._sma(losses.slice(-period));

    if (avgLoss === 0) return 100;

    const rs = avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));

    return parseFloat(rsi.toFixed(2));
  }

  /**
   * 2. MACD (Moving Average Convergence Divergence)
   */
  calculateMACD(fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
    const fastEMA = this._ema(this.closes, fastPeriod);
    const slowEMA = this._ema(this.closes, slowPeriod);

    const macdLine = fastEMA - slowEMA;

    // Signal line calculation (simplified)
    const macdHistory = [];
    for (let i = 0; i < this.closes.length - slowPeriod; i++) {
      const fEMA = this._ema(this.closes.slice(0, slowPeriod + i + 1), fastPeriod);
      const sEMA = this._ema(this.closes.slice(0, slowPeriod + i + 1), slowPeriod);
      macdHistory.push(fEMA - sEMA);
    }

    const signal = this._ema(macdHistory, signalPeriod);
    const histogram = macdLine - signal;

    return {
      macd: parseFloat(macdLine.toFixed(2)),
      signal: parseFloat(signal.toFixed(2)),
      histogram: parseFloat(histogram.toFixed(2))
    };
  }

  /**
   * 3. Bollinger Bands - 볼린저 밴드
   */
  calculateBollingerBands(period = 20, stdDev = 2) {
    const closes = this.closes.slice(-period);
    const middle = this._sma(closes);
    const std = this._standardDeviation(closes);

    return {
      upper: parseFloat((middle + stdDev * std).toFixed(2)),
      middle: parseFloat(middle.toFixed(2)),
      lower: parseFloat((middle - stdDev * std).toFixed(2))
    };
  }

  /**
   * 4. Stochastic Oscillator - 스토캐스틱
   */
  calculateStochastic(kPeriod = 14, dPeriod = 3) {
    const recentData = this.data.slice(-kPeriod);
    const highestHigh = Math.max(...recentData.map(d => d.high));
    const lowestLow = Math.min(...recentData.map(d => d.low));
    const currentClose = this.closes[this.closes.length - 1];

    const k = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;

    // D is SMA of K (simplified)
    const d = k; // In full implementation, would track K history

    return {
      k: parseFloat(k.toFixed(2)),
      d: parseFloat(d.toFixed(2))
    };
  }

  /**
   * 5-8. Moving Averages - 이동평균선
   */
  calculateMovingAverages() {
    return {
      ma5: parseFloat(this._sma(this.closes.slice(-5)).toFixed(2)),
      ma20: parseFloat(this._sma(this.closes.slice(-20)).toFixed(2)),
      ma60: parseFloat(this._sma(this.closes.slice(-60)).toFixed(2)),
      ma120: parseFloat(this._sma(this.closes.slice(-120)).toFixed(2))
    };
  }

  /**
   * 9. OBV (On-Balance Volume) - 거래량 지표
   */
  calculateOBV() {
    let obv = 0;
    for (let i = 1; i < this.data.length; i++) {
      if (this.closes[i] > this.closes[i - 1]) {
        obv += this.volumes[i];
      } else if (this.closes[i] < this.closes[i - 1]) {
        obv -= this.volumes[i];
      }
    }
    return parseInt(obv);
  }

  /**
   * 10. ATR (Average True Range) - 평균 진폭
   */
  calculateATR(period = 14) {
    const trueRanges = [];

    for (let i = 1; i < this.data.length; i++) {
      const high = this.highs[i];
      const low = this.lows[i];
      const prevClose = this.closes[i - 1];

      const tr = Math.max(
        high - low,
        Math.abs(high - prevClose),
        Math.abs(low - prevClose)
      );
      trueRanges.push(tr);
    }

    const atr = this._sma(trueRanges.slice(-period));
    return parseFloat(atr.toFixed(2));
  }

  /**
   * 11. ADX (Average Directional Index) - 추세 강도
   */
  calculateADX(period = 14) {
    // Simplified ADX calculation
    const tr = [];
    const plusDM = [];
    const minusDM = [];

    for (let i = 1; i < this.data.length; i++) {
      const high = this.highs[i];
      const low = this.lows[i];
      const prevHigh = this.highs[i - 1];
      const prevLow = this.lows[i - 1];
      const prevClose = this.closes[i - 1];

      // True Range
      tr.push(Math.max(
        high - low,
        Math.abs(high - prevClose),
        Math.abs(low - prevClose)
      ));

      // Directional Movement
      const upMove = high - prevHigh;
      const downMove = prevLow - low;

      plusDM.push(upMove > downMove && upMove > 0 ? upMove : 0);
      minusDM.push(downMove > upMove && downMove > 0 ? downMove : 0);
    }

    const avgTR = this._sma(tr.slice(-period));
    const avgPlusDM = this._sma(plusDM.slice(-period));
    const avgMinusDM = this._sma(minusDM.slice(-period));

    const plusDI = (avgPlusDM / avgTR) * 100;
    const minusDI = (avgMinusDM / avgTR) * 100;

    const dx = (Math.abs(plusDI - minusDI) / (plusDI + minusDI)) * 100;

    return parseFloat(dx.toFixed(2));
  }

  /**
   * 12. Volume Analysis - 거래량 분석
   */
  calculateVolumeAnalysis(period = 20) {
    const recentVolumes = this.volumes.slice(-period);
    const avgVolume = this._sma(recentVolumes);
    const currentVolume = this.volumes[this.volumes.length - 1];

    return {
      current: currentVolume,
      average: parseFloat(avgVolume.toFixed(2)),
      ratio: parseFloat((currentVolume / avgVolume).toFixed(2))
    };
  }

  /**
   * 13. Price Rate of Change - 가격 변화율
   */
  calculateROC(period = 12) {
    const currentPrice = this.closes[this.closes.length - 1];
    const pastPrice = this.closes[this.closes.length - 1 - period];

    const roc = ((currentPrice - pastPrice) / pastPrice) * 100;
    return parseFloat(roc.toFixed(2));
  }

  /**
   * 14. Money Flow Index - 자금 흐름 지수
   */
  calculateMFI(period = 14) {
    const typicalPrices = [];
    const moneyFlows = [];

    for (let i = 0; i < this.data.length; i++) {
      const tp = (this.highs[i] + this.lows[i] + this.closes[i]) / 3;
      typicalPrices.push(tp);
      moneyFlows.push(tp * this.volumes[i]);
    }

    let positiveFlow = 0;
    let negativeFlow = 0;

    for (let i = this.data.length - period; i < this.data.length - 1; i++) {
      if (typicalPrices[i + 1] > typicalPrices[i]) {
        positiveFlow += moneyFlows[i + 1];
      } else {
        negativeFlow += moneyFlows[i + 1];
      }
    }

    if (negativeFlow === 0) return 100;

    const moneyRatio = positiveFlow / negativeFlow;
    const mfi = 100 - (100 / (1 + moneyRatio));

    return parseFloat(mfi.toFixed(2));
  }

  /**
   * 전체 지표 계산
   */
  calculateAll() {
    return {
      rsi_14: this.calculateRSI(14),
      macd: this.calculateMACD(),
      bollinger: this.calculateBollingerBands(),
      stochastic: this.calculateStochastic(),
      ma: this.calculateMovingAverages(),
      obv: this.calculateOBV(),
      atr: this.calculateATR(),
      adx: this.calculateADX(),
      volume: this.calculateVolumeAnalysis(),
      roc: this.calculateROC(),
      mfi: this.calculateMFI()
    };
  }

  // Helper functions
  _sma(values) {
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  _ema(values, period) {
    const k = 2 / (period + 1);
    let ema = values[0];

    for (let i = 1; i < values.length; i++) {
      ema = values[i] * k + ema * (1 - k);
    }

    return ema;
  }

  _standardDeviation(values) {
    const avg = this._sma(values);
    const squareDiffs = values.map(value => Math.pow(value - avg, 2));
    const avgSquareDiff = this._sma(squareDiffs);
    return Math.sqrt(avgSquareDiff);
  }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TechnicalIndicators;
}
