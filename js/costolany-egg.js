/**
 * WaveMaster Pro v5.1 - Kostolany Egg Theory
 * 코스톨라니 달걀 이론 분석 모듈
 *
 * Kostolany Egg Cycle:
 * Phase A: 조정 (Correction) - Pessimism → Skepticism
 * Phase B: 동반 상승 (Accompanying Rise) - Optimism
 * Phase C: 과열 (Overheating) - Greed → Euphoria
 * Phase D: 동반 하락 (Accompanying Fall) - Fear → Panic
 */

class KostolanyEggAnalysis {
  constructor(data, technicalIndicators) {
    this.data = data;
    this.closes = data.map(d => d.close);
    this.volumes = data.map(d => d.volume);
    this.indicators = technicalIndicators;

    // 달걀 이론의 4단계
    this.phases = {
      A: { name: 'Correction A', sentiment: ['Pessimism', 'Skepticism'], action: 'Accumulate' },
      B: { name: 'Correction B', sentiment: ['Hope', 'Relief'], action: 'Accumulate' },
      C: { name: 'Rally C', sentiment: ['Optimism', 'Greed'], action: 'Hold/Reduce' },
      D: { name: 'Rally D', sentiment: ['Euphoria', 'Complacency'], action: 'Distribute' },
      E: { name: 'Distribution E', sentiment: ['Anxiety', 'Denial'], action: 'Sell' },
      F: { name: 'Distribution F', sentiment: ['Fear', 'Desperation'], action: 'Exit' },
      G: { name: 'Panic G', sentiment: ['Panic', 'Capitulation'], action: 'Wait' },
      H: { name: 'Panic H', sentiment: ['Despondency', 'Depression'], action: 'Prepare' }
    };
  }

  /**
   * 현재 시장 국면 분석
   */
  identifyPhase() {
    // 1. 가격 추세 분석
    const priceTrend = this._analyzePriceTrend();

    // 2. 거래량 추세 분석
    const volumeTrend = this._analyzeVolumeTrend();

    // 3. 기술적 지표 기반 모멘텀
    const momentum = this._analyzeMomentum();

    // 4. 변동성 분석
    const volatility = this._analyzeVolatility();

    // 5. 종합 판단
    const phase = this._determinePhase(priceTrend, volumeTrend, momentum, volatility);

    return {
      phase: phase.code,
      phase_name: phase.name,
      sentiment: phase.sentiment,
      action: phase.action,
      characteristics: phase.characteristics,
      market_psychology: this._getMarketPsychology(phase.code),
      timing: this._getTimingAdvice(phase.code),
      confidence: phase.confidence
    };
  }

  /**
   * 가격 추세 분석
   */
  _analyzePriceTrend() {
    const currentPrice = this.closes[this.closes.length - 1];
    const ma20 = this.indicators.ma.ma20;
    const ma60 = this.indicators.ma.ma60;
    const ma120 = this.indicators.ma.ma120;

    // 단기, 중기, 장기 추세
    const shortTerm = currentPrice > ma20 ? 'up' : 'down';
    const mediumTerm = ma20 > ma60 ? 'up' : 'down';
    const longTerm = ma60 > ma120 ? 'up' : 'down';

    // 추세 강도
    const trendStrength = this._calculateTrendStrength();

    return {
      direction: shortTerm === mediumTerm && mediumTerm === longTerm ? shortTerm : 'mixed',
      strength: trendStrength,
      shortTerm,
      mediumTerm,
      longTerm,
      golden_cross: ma20 > ma60 && ma60 > ma120,
      dead_cross: ma20 < ma60 && ma60 < ma120
    };
  }

  /**
   * 거래량 추세 분석
   */
  _analyzeVolumeTrend() {
    const recentVolumes = this.volumes.slice(-20);
    const avgVolume = recentVolumes.reduce((a, b) => a + b, 0) / recentVolumes.length;
    const currentVolume = this.volumes[this.volumes.length - 1];

    // 거래량 증가 추세
    const volumeTrend = currentVolume > avgVolume * 1.2 ? 'increasing' :
                        currentVolume < avgVolume * 0.8 ? 'decreasing' : 'stable';

    // OBV 추세
    const obvTrend = this.indicators.obv > 0 ? 'accumulation' : 'distribution';

    return {
      trend: volumeTrend,
      obv_signal: obvTrend,
      ratio: currentVolume / avgVolume,
      current: currentVolume,
      average: avgVolume
    };
  }

  /**
   * 모멘텀 분석
   */
  _analyzeMomentum() {
    const rsi = this.indicators.rsi_14;
    const macd = this.indicators.macd;
    const stochastic = this.indicators.stochastic;

    // RSI 상태
    const rsiState = rsi > 70 ? 'overbought' :
                     rsi < 30 ? 'oversold' : 'neutral';

    // MACD 상태
    const macdState = macd.histogram > 0 ? 'bullish' : 'bearish';

    // Stochastic 상태
    const stochState = stochastic.k > 80 ? 'overbought' :
                       stochastic.k < 20 ? 'oversold' : 'neutral';

    // 종합 모멘텀
    let momentumScore = 0;
    if (rsiState === 'overbought') momentumScore += 2;
    if (rsiState === 'oversold') momentumScore -= 2;
    if (macdState === 'bullish') momentumScore += 1;
    if (macdState === 'bearish') momentumScore -= 1;

    return {
      score: momentumScore,
      rsi_state: rsiState,
      macd_state: macdState,
      stochastic_state: stochState,
      overall: momentumScore > 1 ? 'strong_bullish' :
               momentumScore < -1 ? 'strong_bearish' : 'neutral'
    };
  }

  /**
   * 변동성 분석
   */
  _analyzeVolatility() {
    const atr = this.indicators.atr;
    const bollinger = this.indicators.bollinger;
    const currentPrice = this.closes[this.closes.length - 1];

    // 볼린저 밴드 폭
    const bandWidth = ((bollinger.upper - bollinger.lower) / bollinger.middle) * 100;

    // 가격 위치 (볼린저 밴드 내)
    const pricePosition = ((currentPrice - bollinger.lower) / (bollinger.upper - bollinger.lower)) * 100;

    return {
      atr: atr,
      band_width: parseFloat(bandWidth.toFixed(2)),
      price_position: parseFloat(pricePosition.toFixed(2)),
      volatility_level: bandWidth > 10 ? 'high' : bandWidth < 5 ? 'low' : 'moderate'
    };
  }

  /**
   * 추세 강도 계산
   */
  _calculateTrendStrength() {
    const adx = this.indicators.adx;

    if (adx > 50) return 'very_strong';
    if (adx > 25) return 'strong';
    if (adx > 20) return 'moderate';
    return 'weak';
  }

  /**
   * 코스톨라니 달걀 국면 판단
   */
  _determinePhase(priceTrend, volumeTrend, momentum, volatility) {
    let phaseCode = 'A';
    let confidence = 0.5;

    // Phase A-B: 조정 국면 (하락 → 바닥 → 회복)
    if (priceTrend.direction === 'down' && momentum.overall === 'strong_bearish') {
      if (volumeTrend.trend === 'increasing' && momentum.rsi_state === 'oversold') {
        phaseCode = 'H'; // Panic/Capitulation
        confidence = 0.8;
      } else {
        phaseCode = 'G'; // Panic
        confidence = 0.7;
      }
    } else if (priceTrend.direction === 'down' && momentum.overall === 'neutral') {
      phaseCode = 'F'; // Distribution/Fear
      confidence = 0.65;
    } else if (priceTrend.direction === 'mixed' && momentum.rsi_state === 'oversold') {
      if (volumeTrend.obv_signal === 'accumulation') {
        phaseCode = 'A'; // Correction A - 매집 시작
        confidence = 0.75;
      } else {
        phaseCode = 'B'; // Correction B - 회복 준비
        confidence = 0.7;
      }
    }

    // Phase C-D: 상승 국면 (상승 → 과열)
    else if (priceTrend.direction === 'up' && priceTrend.golden_cross) {
      if (momentum.overall === 'strong_bullish' && volumeTrend.trend === 'increasing') {
        if (momentum.rsi_state === 'overbought' && volatility.volatility_level === 'high') {
          phaseCode = 'D'; // Rally D - 과열/분산
          confidence = 0.85;
        } else {
          phaseCode = 'C'; // Rally C - 강세
          confidence = 0.8;
        }
      } else {
        phaseCode = 'B'; // Correction B - 초기 상승
        confidence = 0.7;
      }
    }

    // Phase E: 분산 시작
    else if (priceTrend.direction === 'up' && momentum.overall === 'neutral') {
      if (volumeTrend.trend === 'decreasing' && momentum.rsi_state === 'overbought') {
        phaseCode = 'E'; // Distribution E
        confidence = 0.75;
      }
    }

    const phase = this.phases[phaseCode];

    return {
      code: phaseCode,
      name: phase.name,
      sentiment: phase.sentiment,
      action: phase.action,
      confidence: confidence,
      characteristics: this._getPhaseCharacteristics(phaseCode, priceTrend, volumeTrend, momentum)
    };
  }

  /**
   * 국면별 특성
   */
  _getPhaseCharacteristics(phaseCode, priceTrend, volumeTrend, momentum) {
    const characteristics = {
      price_trend: priceTrend.direction,
      volume_trend: volumeTrend.trend,
      momentum: momentum.overall,
      trend_strength: priceTrend.strength
    };

    return characteristics;
  }

  /**
   * 시장 심리 분석
   */
  _getMarketPsychology(phaseCode) {
    const psychology = {
      A: {
        investor_sentiment: 'Pessimistic but starting to accumulate',
        smart_money: 'Accumulating',
        retail_investors: 'Fearful and selling',
        market_mood: 'Despair turning to skepticism'
      },
      B: {
        investor_sentiment: 'Cautiously optimistic',
        smart_money: 'Continuing to accumulate',
        retail_investors: 'Still uncertain',
        market_mood: 'Hope emerging'
      },
      C: {
        investor_sentiment: 'Optimistic and confident',
        smart_money: 'Holding and selective buying',
        retail_investors: 'Starting to buy',
        market_mood: 'Greed starting to build'
      },
      D: {
        investor_sentiment: 'Euphoric and overconfident',
        smart_money: 'Distributing to retail',
        retail_investors: 'FOMO buying',
        market_mood: 'Extreme greed and complacency'
      },
      E: {
        investor_sentiment: 'Anxious and in denial',
        smart_money: 'Exiting positions',
        retail_investors: 'Holding and hoping',
        market_mood: 'Denial of downturn'
      },
      F: {
        investor_sentiment: 'Fearful and desperate',
        smart_money: 'Already out',
        retail_investors: 'Panic selling begins',
        market_mood: 'Fear spreading'
      },
      G: {
        investor_sentiment: 'Panic and capitulation',
        smart_money: 'Waiting on sidelines',
        retail_investors: 'Mass selling',
        market_mood: 'Panic and desperation'
      },
      H: {
        investor_sentiment: 'Depression and despondency',
        smart_money: 'Starting to look for opportunities',
        retail_investors: 'Complete capitulation',
        market_mood: 'Maximum pessimism - contrarian opportunity'
      }
    };

    return psychology[phaseCode] || psychology['A'];
  }

  /**
   * 타이밍 조언
   */
  _getTimingAdvice(phaseCode) {
    const timing = {
      A: {
        entry: 'Good time to start accumulating',
        exit: 'Too early to sell',
        strategy: 'Dollar-cost averaging into position',
        risk_level: 'Moderate',
        time_horizon: '6-12 months'
      },
      B: {
        entry: 'Last chance for good entry',
        exit: 'Way too early',
        strategy: 'Continue accumulating',
        risk_level: 'Moderate-Low',
        time_horizon: '6-9 months'
      },
      C: {
        entry: 'Entry becoming expensive',
        exit: 'Not yet, but prepare',
        strategy: 'Hold and monitor closely',
        risk_level: 'Moderate',
        time_horizon: '3-6 months'
      },
      D: {
        entry: 'Avoid new entries',
        exit: 'Start reducing position',
        strategy: 'Take profits gradually',
        risk_level: 'High',
        time_horizon: '1-3 months'
      },
      E: {
        entry: 'Avoid',
        exit: 'Reduce exposure significantly',
        strategy: 'Exit most positions',
        risk_level: 'High',
        time_horizon: '1-2 months'
      },
      F: {
        entry: 'Absolutely avoid',
        exit: 'Exit remaining positions',
        strategy: 'Move to cash/safety',
        risk_level: 'Very High',
        time_horizon: 'Immediate'
      },
      G: {
        entry: 'Wait for stabilization',
        exit: 'If still holding, exit on any bounce',
        strategy: 'Stay in cash, wait',
        risk_level: 'Extreme',
        time_horizon: 'Wait for Phase A'
      },
      H: {
        entry: 'Prepare watchlist, but wait',
        exit: 'All positions should be out',
        strategy: 'Research for next cycle',
        risk_level: 'Extreme but opportunity forming',
        time_horizon: 'Transition to Phase A soon'
      }
    };

    return timing[phaseCode] || timing['A'];
  }

  /**
   * 전체 코스톨라니 달걀 분석
   */
  analyze() {
    return this.identifyPhase();
  }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = KostolanyEggAnalysis;
}
