/**
 * WaveMaster Pro v5.1 - Elliott Wave Analysis
 * 엘리어트 파동 이론 분석 모듈
 *
 * Elliott Wave Theory:
 * - Impulse Waves: 1, 2, 3, 4, 5 (추세 파동)
 * - Corrective Waves: A, B, C (조정 파동)
 */

class ElliottWaveAnalysis {
  constructor(data) {
    this.data = data; // Array of {date, close, high, low}
    this.closes = data.map(d => d.close);
    this.highs = data.map(d => d.high);
    this.lows = data.map(d => d.low);
  }

  /**
   * 주요 고점과 저점 찾기 (Pivot Points)
   */
  findPivotPoints(sensitivity = 5) {
    const pivots = [];

    for (let i = sensitivity; i < this.data.length - sensitivity; i++) {
      const current = this.closes[i];
      const leftWindow = this.closes.slice(i - sensitivity, i);
      const rightWindow = this.closes.slice(i + 1, i + sensitivity + 1);

      // 고점 (Peak)
      if (leftWindow.every(p => p < current) && rightWindow.every(p => p < current)) {
        pivots.push({
          index: i,
          date: this.data[i].date,
          price: current,
          type: 'peak'
        });
      }

      // 저점 (Trough)
      if (leftWindow.every(p => p > current) && rightWindow.every(p => p > current)) {
        pivots.push({
          index: i,
          date: this.data[i].date,
          price: current,
          type: 'trough'
        });
      }
    }

    return pivots;
  }

  /**
   * 파동 패턴 식별
   */
  identifyWavePattern() {
    const pivots = this.findPivotPoints(5);

    if (pivots.length < 5) {
      return {
        current_wave: 'Insufficient Data',
        wave_strength: 0,
        next_target: null,
        correction_level: null,
        confidence: 0
      };
    }

    // 최근 5개 피벗으로 파동 분석
    const recentPivots = pivots.slice(-5);
    const currentPrice = this.closes[this.closes.length - 1];

    // 파동 방향 및 강도 계산
    const waveMovements = [];
    for (let i = 1; i < recentPivots.length; i++) {
      const movement = {
        from: recentPivots[i - 1].price,
        to: recentPivots[i].price,
        magnitude: Math.abs(recentPivots[i].price - recentPivots[i - 1].price),
        direction: recentPivots[i].price > recentPivots[i - 1].price ? 'up' : 'down',
        percent: ((recentPivots[i].price - recentPivots[i - 1].price) / recentPivots[i - 1].price) * 100
      };
      waveMovements.push(movement);
    }

    // 현재 파동 식별
    const currentWave = this._identifyCurrentWave(waveMovements, currentPrice, recentPivots);

    // 다음 목표가 계산 (피보나치 확장)
    const lastPivot = recentPivots[recentPivots.length - 1];
    const nextTarget = this._calculateNextTarget(waveMovements, lastPivot, currentWave);

    // 조정 레벨 계산 (피보나치 되돌림)
    const correctionLevel = this._calculateCorrectionLevel(waveMovements, lastPivot);

    return {
      current_wave: currentWave.name,
      wave_strength: currentWave.strength,
      next_target: nextTarget,
      correction_level: correctionLevel,
      confidence: this._calculateConfidence(waveMovements),
      pivots: recentPivots,
      wave_details: {
        movements: waveMovements,
        current_price: currentPrice,
        trend: this._determineTrend(waveMovements)
      }
    };
  }

  /**
   * 현재 파동 식별
   */
  _identifyCurrentWave(movements, currentPrice, pivots) {
    const lastPivot = pivots[pivots.length - 1];
    const trend = this._determineTrend(movements);

    // 상승 추세
    if (trend === 'bullish') {
      const upMoves = movements.filter(m => m.direction === 'up');

      if (upMoves.length === 1) {
        return { name: 'Wave 1', strength: 0.6, type: 'impulse' };
      } else if (upMoves.length === 2) {
        // Wave 3는 보통 가장 강력함
        const wave3Strength = movements[movements.length - 1].magnitude;
        const wave1Strength = movements[0].magnitude;

        if (wave3Strength > wave1Strength * 1.2) {
          return { name: 'Wave 3', strength: 0.85, type: 'impulse' };
        } else {
          return { name: 'Wave 2', strength: 0.4, type: 'corrective' };
        }
      } else if (upMoves.length >= 3) {
        return { name: 'Wave 5', strength: 0.7, type: 'impulse' };
      }
    }

    // 하락 추세
    else if (trend === 'bearish') {
      const downMoves = movements.filter(m => m.direction === 'down');

      if (downMoves.length === 1) {
        return { name: 'Wave A', strength: 0.5, type: 'corrective' };
      } else if (downMoves.length === 2) {
        return { name: 'Wave B', strength: 0.3, type: 'corrective' };
      } else {
        return { name: 'Wave C', strength: 0.6, type: 'corrective' };
      }
    }

    // 횡보
    return { name: 'Consolidation', strength: 0.2, type: 'neutral' };
  }

  /**
   * 추세 판단
   */
  _determineTrend(movements) {
    if (movements.length < 2) return 'neutral';

    const upMoves = movements.filter(m => m.direction === 'up').length;
    const downMoves = movements.filter(m => m.direction === 'down').length;

    if (upMoves > downMoves) return 'bullish';
    if (downMoves > upMoves) return 'bearish';
    return 'neutral';
  }

  /**
   * 다음 목표가 계산 (피보나치 확장)
   */
  _calculateNextTarget(movements, lastPivot, currentWave) {
    if (movements.length < 2) return null;

    const lastMove = movements[movements.length - 1];
    const baseMove = movements[movements.length - 2];

    // Wave 3 목표: 1.618 * Wave 1
    // Wave 5 목표: 0.618 * Wave 1-3 range

    let targetMultiplier = 1.618; // Fibonacci extension

    if (currentWave.name === 'Wave 3') {
      targetMultiplier = 1.618;
    } else if (currentWave.name === 'Wave 5') {
      targetMultiplier = 1.0;
    } else if (currentWave.name.includes('Wave A') || currentWave.name.includes('Wave C')) {
      targetMultiplier = 1.0;
    }

    const targetPrice = lastPivot.price + (baseMove.magnitude * targetMultiplier * (lastMove.direction === 'up' ? 1 : -1));

    return Math.round(targetPrice);
  }

  /**
   * 조정 레벨 계산 (피보나치 되돌림)
   */
  _calculateCorrectionLevel(movements, lastPivot) {
    if (movements.length < 1) return null;

    const lastMove = movements[movements.length - 1];

    // 피보나치 되돌림: 0.382, 0.5, 0.618
    const retracement = 0.618; // 가장 일반적인 되돌림 레벨

    const correctionPrice = lastPivot.price - (lastMove.magnitude * retracement * (lastMove.direction === 'up' ? 1 : -1));

    return Math.round(correctionPrice);
  }

  /**
   * 신뢰도 계산
   */
  _calculateConfidence(movements) {
    if (movements.length < 3) return 0.3;
    if (movements.length < 5) return 0.6;

    // 파동 간 관계가 피보나치 비율에 가까울수록 높은 신뢰도
    let totalScore = 0;
    let comparisons = 0;

    for (let i = 1; i < movements.length; i++) {
      const ratio = movements[i].magnitude / movements[i - 1].magnitude;

      // 이상적인 피보나치 비율: 0.618, 1.0, 1.618, 2.618
      const fibonacciRatios = [0.618, 1.0, 1.618, 2.618];
      const closestRatio = fibonacciRatios.reduce((prev, curr) =>
        Math.abs(curr - ratio) < Math.abs(prev - ratio) ? curr : prev
      );

      const deviation = Math.abs(ratio - closestRatio) / closestRatio;
      const score = Math.max(0, 1 - deviation);

      totalScore += score;
      comparisons++;
    }

    const confidence = totalScore / comparisons;
    return parseFloat(confidence.toFixed(2));
  }

  /**
   * 전체 엘리어트 파동 분석
   */
  analyze() {
    return this.identifyWavePattern();
  }

  /**
   * 파동 예측 (미래 시나리오)
   */
  predictFutureWaves(currentWave) {
    const scenarios = {
      'Wave 1': {
        next: 'Wave 2 (조정)',
        expected_correction: '38.2% - 50% 되돌림',
        then: 'Wave 3 (강력한 상승)'
      },
      'Wave 2': {
        next: 'Wave 3 (급등)',
        expected_move: '161.8% 확장',
        then: 'Wave 4 (조정)'
      },
      'Wave 3': {
        next: 'Wave 4 (조정)',
        expected_correction: '23.6% - 38.2% 되돌림',
        then: 'Wave 5 (마지막 상승)'
      },
      'Wave 4': {
        next: 'Wave 5 (상승)',
        expected_move: '61.8% - 100% 확장',
        then: 'Wave A (하락 시작)'
      },
      'Wave 5': {
        next: 'Wave A (조정 시작)',
        expected_correction: '38.2% - 61.8% 되돌림',
        then: 'Wave B (반등)'
      },
      'Wave A': {
        next: 'Wave B (반등)',
        expected_move: '50% - 61.8% 되돌림',
        then: 'Wave C (마지막 하락)'
      },
      'Wave B': {
        next: 'Wave C (하락)',
        expected_move: '100% - 161.8% 확장',
        then: '새로운 사이클 시작'
      },
      'Wave C': {
        next: '새로운 Wave 1',
        expected_move: '상승 전환',
        then: '새로운 상승 사이클'
      }
    };

    return scenarios[currentWave] || {
      next: 'Unknown',
      expected_move: 'Insufficient data',
      then: 'Continue monitoring'
    };
  }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ElliottWaveAnalysis;
}
