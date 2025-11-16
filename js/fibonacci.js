/**
 * WaveMaster Pro v5.1 - Fibonacci Analysis
 * 피보나치 수열 및 황금비율 분석 모듈
 *
 * Fibonacci Levels:
 * - Retracement: 23.6%, 38.2%, 50%, 61.8%, 78.6%
 * - Extension: 127.2%, 161.8%, 200%, 261.8%, 423.6%
 */

class FibonacciAnalysis {
  constructor(data) {
    this.data = data;
    this.closes = data.map(d => d.close);
    this.highs = data.map(d => d.high);
    this.lows = data.map(d => d.low);

    // 황금비율 (Golden Ratio)
    this.PHI = 1.618033988749895;
    this.GOLDEN_RATIO = 0.618033988749895;

    // 피보나치 수열
    this.fibonacciSequence = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610];
  }

  /**
   * 피보나치 되돌림 레벨 계산
   * (Fibonacci Retracement)
   */
  calculateRetracement(customSwing = null) {
    const swing = customSwing || this._findSwingPoints();

    const high = swing.high;
    const low = swing.low;
    const range = high - low;

    // 상승 추세 (저점 → 고점)
    const retracementLevels = {
      type: swing.trend,
      high: high,
      low: low,
      range: range,
      levels: {}
    };

    if (swing.trend === 'uptrend') {
      // 고점에서 되돌림
      retracementLevels.levels = {
        r0: parseFloat(high.toFixed(2)),              // 0% (고점)
        r236: parseFloat((high - range * 0.236).toFixed(2)),   // 23.6%
        r382: parseFloat((high - range * 0.382).toFixed(2)),   // 38.2%
        r500: parseFloat((high - range * 0.500).toFixed(2)),   // 50.0%
        r618: parseFloat((high - range * 0.618).toFixed(2)),   // 61.8% (Golden Ratio)
        r786: parseFloat((high - range * 0.786).toFixed(2)),   // 78.6%
        r1: parseFloat(low.toFixed(2))                // 100% (저점)
      };
    } else {
      // 하락 추세 (고점 → 저점)
      retracementLevels.levels = {
        r0: parseFloat(low.toFixed(2)),               // 0% (저점)
        r236: parseFloat((low + range * 0.236).toFixed(2)),    // 23.6%
        r382: parseFloat((low + range * 0.382).toFixed(2)),    // 38.2%
        r500: parseFloat((low + range * 0.500).toFixed(2)),    // 50.0%
        r618: parseFloat((low + range * 0.618).toFixed(2)),    // 61.8% (Golden Ratio)
        r786: parseFloat((low + range * 0.786).toFixed(2)),    // 78.6%
        r1: parseFloat(high.toFixed(2))               // 100% (고점)
      };
    }

    return retracementLevels;
  }

  /**
   * 피보나치 확장 레벨 계산
   * (Fibonacci Extension)
   */
  calculateExtension(customSwing = null) {
    const swing = customSwing || this._findSwingPoints();

    const high = swing.high;
    const low = swing.low;
    const range = high - low;

    const extensionLevels = {
      type: swing.trend,
      base_range: range,
      levels: {}
    };

    if (swing.trend === 'uptrend') {
      // 상승 추세 확장
      extensionLevels.levels = {
        e0: parseFloat(high.toFixed(2)),              // 0% (현재 고점)
        e618: parseFloat((high + range * 0.618).toFixed(2)),   // 61.8%
        e1000: parseFloat((high + range * 1.000).toFixed(2)),  // 100%
        e1272: parseFloat((high + range * 1.272).toFixed(2)),  // 127.2%
        e1618: parseFloat((high + range * 1.618).toFixed(2)),  // 161.8% (Golden Ratio Extension)
        e2000: parseFloat((high + range * 2.000).toFixed(2)),  // 200%
        e2618: parseFloat((high + range * 2.618).toFixed(2)),  // 261.8%
        e4236: parseFloat((high + range * 4.236).toFixed(2))   // 423.6%
      };
    } else {
      // 하락 추세 확장
      extensionLevels.levels = {
        e0: parseFloat(low.toFixed(2)),               // 0% (현재 저점)
        e618: parseFloat((low - range * 0.618).toFixed(2)),    // 61.8%
        e1000: parseFloat((low - range * 1.000).toFixed(2)),   // 100%
        e1272: parseFloat((low - range * 1.272).toFixed(2)),   // 127.2%
        e1618: parseFloat((low - range * 1.618).toFixed(2)),   // 161.8% (Golden Ratio Extension)
        e2000: parseFloat((low - range * 2.000).toFixed(2)),   // 200%
        e2618: parseFloat((low - range * 2.618).toFixed(2)),   // 261.8%
        e4236: parseFloat((low - range * 4.236).toFixed(2))    // 423.6%
      };
    }

    return extensionLevels;
  }

  /**
   * 피보나치 팬 (Fibonacci Fan)
   */
  calculateFan(customSwing = null) {
    const swing = customSwing || this._findSwingPoints();

    const startPrice = swing.trend === 'uptrend' ? swing.low : swing.high;
    const endPrice = swing.trend === 'uptrend' ? swing.high : swing.low;
    const priceRange = Math.abs(endPrice - startPrice);

    // 팬 라인 각도
    const fanLines = {
      type: swing.trend,
      start: startPrice,
      end: endPrice,
      lines: {
        fan_382: parseFloat((startPrice + priceRange * 0.382 * (swing.trend === 'uptrend' ? 1 : -1)).toFixed(2)),
        fan_500: parseFloat((startPrice + priceRange * 0.500 * (swing.trend === 'uptrend' ? 1 : -1)).toFixed(2)),
        fan_618: parseFloat((startPrice + priceRange * 0.618 * (swing.trend === 'uptrend' ? 1 : -1)).toFixed(2))
      }
    };

    return fanLines;
  }

  /**
   * 피보나치 타임존 (Fibonacci Time Zones)
   */
  calculateTimeZones(startIndex = 0) {
    const timeZones = [];

    for (let i = 0; i < this.fibonacciSequence.length; i++) {
      const fibNumber = this.fibonacciSequence[i];
      const targetIndex = startIndex + fibNumber;

      if (targetIndex < this.data.length) {
        timeZones.push({
          fibonacci: fibNumber,
          index: targetIndex,
          date: this.data[targetIndex].date,
          price: this.data[targetIndex].close
        });
      }
    }

    return timeZones;
  }

  /**
   * 현재 가격이 어느 피보나치 레벨 근처에 있는지 판단
   */
  getCurrentLevel() {
    const currentPrice = this.closes[this.closes.length - 1];
    const retracement = this.calculateRetracement();

    let closestLevel = null;
    let minDistance = Infinity;

    for (const [key, value] of Object.entries(retracement.levels)) {
      const distance = Math.abs(currentPrice - value);
      const percentDistance = (distance / currentPrice) * 100;

      if (percentDistance < 2 && distance < minDistance) {  // Within 2%
        minDistance = distance;
        closestLevel = {
          level: key,
          price: value,
          distance_percent: parseFloat(percentDistance.toFixed(2)),
          significance: this._getLevelSignificance(key)
        };
      }
    }

    return {
      current_price: currentPrice,
      nearest_level: closestLevel,
      all_levels: retracement.levels
    };
  }

  /**
   * 레벨별 중요도
   */
  _getLevelSignificance(level) {
    const significance = {
      r0: { importance: 'critical', description: 'Swing High/Low' },
      r236: { importance: 'moderate', description: 'Weak retracement' },
      r382: { importance: 'high', description: 'Strong support/resistance' },
      r500: { importance: 'high', description: 'Psychological level' },
      r618: { importance: 'critical', description: 'Golden Ratio - Key level' },
      r786: { importance: 'moderate', description: 'Deep retracement' },
      r1: { importance: 'critical', description: 'Swing High/Low' },
      e1618: { importance: 'critical', description: 'Golden Extension - Major target' }
    };

    return significance[level] || { importance: 'low', description: 'Standard level' };
  }

  /**
   * 스윙 고점/저점 찾기
   */
  _findSwingPoints(lookback = 60) {
    const recentData = this.data.slice(-lookback);
    const recentHighs = recentData.map(d => d.high);
    const recentLows = recentData.map(d => d.low);

    const swingHigh = Math.max(...recentHighs);
    const swingLow = Math.min(...recentLows);

    const highIndex = recentHighs.indexOf(swingHigh);
    const lowIndex = recentLows.indexOf(swingLow);

    // 추세 판단 (저점이 먼저 나왔으면 상승 추세)
    const trend = lowIndex < highIndex ? 'uptrend' : 'downtrend';

    return {
      high: swingHigh,
      low: swingLow,
      high_index: highIndex,
      low_index: lowIndex,
      trend: trend,
      high_date: recentData[highIndex].date,
      low_date: recentData[lowIndex].date
    };
  }

  /**
   * 피보나치 클러스터 (여러 스윙에서의 레벨 중복)
   */
  findClusters() {
    const lookbacks = [30, 60, 90, 120];
    const allLevels = [];

    for (const lookback of lookbacks) {
      if (lookback > this.data.length) continue;

      const swing = this._findSwingPoints(lookback);
      const retracement = this.calculateRetracement(swing);

      for (const [key, value] of Object.entries(retracement.levels)) {
        allLevels.push({
          lookback: lookback,
          level: key,
          price: value
        });
      }
    }

    // 가격대별로 그룹화 (±1% 범위 내)
    const clusters = [];
    const processed = new Set();

    for (let i = 0; i < allLevels.length; i++) {
      if (processed.has(i)) continue;

      const cluster = [allLevels[i]];
      processed.add(i);

      for (let j = i + 1; j < allLevels.length; j++) {
        if (processed.has(j)) continue;

        const priceDiff = Math.abs(allLevels[i].price - allLevels[j].price);
        const percentDiff = (priceDiff / allLevels[i].price) * 100;

        if (percentDiff < 1) {  // Within 1%
          cluster.push(allLevels[j]);
          processed.add(j);
        }
      }

      if (cluster.length >= 2) {  // At least 2 levels converge
        const avgPrice = cluster.reduce((sum, l) => sum + l.price, 0) / cluster.length;
        clusters.push({
          price: parseFloat(avgPrice.toFixed(2)),
          count: cluster.length,
          levels: cluster,
          strength: cluster.length >= 3 ? 'strong' : 'moderate'
        });
      }
    }

    // 강도순으로 정렬
    clusters.sort((a, b) => b.count - a.count);

    return clusters;
  }

  /**
   * 전체 피보나치 분석
   */
  analyze() {
    return {
      retracement: this.calculateRetracement(),
      extension: this.calculateExtension(),
      current_level: this.getCurrentLevel(),
      clusters: this.findClusters(),
      golden_ratio: this.GOLDEN_RATIO,
      swing_points: this._findSwingPoints()
    };
  }

  /**
   * 피보나치 비율 검증 (자연의 법칙)
   */
  static verifyGoldenRatio() {
    const phi = 1.618033988749895;
    const inversePhi = 0.618033988749895;

    return {
      phi: phi,
      inverse_phi: inversePhi,
      relationship: 'phi * inverse_phi ≈ 1',
      verification: Math.abs(phi * inversePhi - 1) < 0.000001,
      nature_examples: [
        '꽃잎 개수',
        '조개 나선',
        '은하 나선팔',
        '인체 비율',
        '파르테논 신전'
      ]
    };
  }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FibonacciAnalysis;
}
