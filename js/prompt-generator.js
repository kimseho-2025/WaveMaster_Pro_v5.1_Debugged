/**
 * WaveMaster Pro v5.1 - AI Prompt Generator
 * 2단계 프롬프트 생성 시스템
 */

class PromptGenerator {
  constructor(analysisData) {
    this.data = analysisData;
  }

  /**
   * 1차 프롬프트: 기술적 분석 검증 요청
   */
  generatePhase1Prompt() {
    const { metadata, technical_indicators, elliott_wave, fibonacci, costolany } = this.data;

    const prompt = `# 기술적 분석 검증 요청

## 📊 제공 데이터

### 종목 정보
- **종목명**: ${metadata.symbol || 'Unknown'}
- **시장**: ${metadata.market || 'KR'}
- **분석 기간**: ${metadata.date_range || 'N/A'}
- **데이터 포인트**: ${metadata.data_points || 0}개
- **마지막 거래일**: ${metadata.last_date || 'N/A'}
- **현재가**: ${metadata.current_price ? metadata.current_price.toLocaleString() : 'N/A'}원

### 계산된 기술적 지표

\`\`\`json
{
  "rsi_14": ${technical_indicators.rsi_14},
  "macd": {
    "macd": ${technical_indicators.macd.macd},
    "signal": ${technical_indicators.macd.signal},
    "histogram": ${technical_indicators.macd.histogram}
  },
  "bollinger_bands": {
    "upper": ${technical_indicators.bollinger.upper},
    "middle": ${technical_indicators.bollinger.middle},
    "lower": ${technical_indicators.bollinger.lower}
  },
  "stochastic": {
    "k": ${technical_indicators.stochastic.k},
    "d": ${technical_indicators.stochastic.d}
  },
  "moving_averages": {
    "ma5": ${technical_indicators.ma.ma5},
    "ma20": ${technical_indicators.ma.ma20},
    "ma60": ${technical_indicators.ma.ma60},
    "ma120": ${technical_indicators.ma.ma120}
  },
  "obv": ${technical_indicators.obv},
  "atr": ${technical_indicators.atr},
  "adx": ${technical_indicators.adx},
  "volume_analysis": {
    "current": ${technical_indicators.volume.current},
    "average": ${technical_indicators.volume.average},
    "ratio": ${technical_indicators.volume.ratio}
  },
  "roc_12": ${technical_indicators.roc},
  "mfi_14": ${technical_indicators.mfi}
}
\`\`\`

### 엘리어트 파동 분석

\`\`\`json
{
  "current_wave": "${elliott_wave.current_wave}",
  "wave_strength": ${elliott_wave.wave_strength},
  "next_target": ${elliott_wave.next_target || 'null'},
  "correction_level": ${elliott_wave.correction_level || 'null'},
  "confidence": ${elliott_wave.confidence}
}
\`\`\`

### 피보나치 레벨

\`\`\`json
{
  "retracement": {
    "r0": ${fibonacci.retracement.levels.r0},
    "r236": ${fibonacci.retracement.levels.r236},
    "r382": ${fibonacci.retracement.levels.r382},
    "r500": ${fibonacci.retracement.levels.r500},
    "r618": ${fibonacci.retracement.levels.r618},
    "r1": ${fibonacci.retracement.levels.r1}
  },
  "extension": {
    "e1618": ${fibonacci.extension.levels.e1618},
    "e2618": ${fibonacci.extension.levels.e2618}
  },
  "current_level": "${fibonacci.current_level.nearest_level ? fibonacci.current_level.nearest_level.level : 'none'}"
}
\`\`\`

### 코스톨라니 달걀 분석

\`\`\`json
{
  "phase": "${costolany.phase}",
  "phase_name": "${costolany.phase_name}",
  "sentiment": ${JSON.stringify(costolany.sentiment)},
  "action": "${costolany.action}",
  "confidence": ${costolany.confidence}
}
\`\`\`

---

## 🎯 요청 사항

위의 기술적 지표들을 **재계산**하여 검증해주십시오.
특히 다음 사항들을 확인해주세요:

1. **RSI 계산의 정확성** (14일 기준)
2. **MACD 수치의 적절성** (12, 26, 9 파라미터)
3. **볼린저 밴드의 위치** (20일, 2σ)
4. **이동평균선의 배열** (골든크로스/데드크로스 여부)
5. **엘리어트 파동 식별의 타당성**
6. **피보나치 레벨의 유효성**
7. **코스톨라니 달걀 국면 판단의 적절성**

---

## 📤 출력 형식

다음 JSON 형식으로 검증 결과를 반환해주세요:

\`\`\`json
{
  "technical_indicators": {
    "rsi_14": <재계산된 값>,
    "macd": { "macd": ..., "signal": ..., "histogram": ... },
    "bollinger": { "upper": ..., "middle": ..., "lower": ... },
    "stochastic": { "k": ..., "d": ... },
    "ma": { "ma5": ..., "ma20": ..., "ma60": ..., "ma120": ... },
    "obv": ...,
    "atr": ...,
    "adx": ...,
    "volume": { "current": ..., "average": ..., "ratio": ... },
    "roc": ...,
    "mfi": ...
  },
  "elliott_wave": {
    "current_wave": "...",
    "wave_strength": ...,
    "next_target": ...,
    "correction_level": ...,
    "confidence": ...
  },
  "fibonacci": {
    "retracement": { ... },
    "extension": { ... }
  },
  "costolany_egg": {
    "phase": "...",
    "sentiment": [...],
    "action": "..."
  },
  "validation": {
    "accuracy_score": 0.0-1.0,
    "discrepancies": [
      "목록..."
    ],
    "recommendations": [
      "개선 사항..."
    ]
  }
}
\`\`\`

**중요**: JSON 양식을 정확히 일치시켜 주십시오.`;

    return prompt;
  }

  /**
   * 2차 프롬프트: 투자 가이드 요청
   */
  generatePhase2Prompt(validatedData, investmentInfo) {
    const prompt = `# 📈 투자 가이드 요청

## 🔬 보정된 기술적 분석 데이터

### 검증 완료 지표

\`\`\`json
${JSON.stringify(validatedData, null, 2)}
\`\`\`

---

## 💼 투자 정보

- **진입가**: ${investmentInfo.entry_price ? investmentInfo.entry_price.toLocaleString() : 'N/A'}원
- **진입일**: ${investmentInfo.entry_date || 'N/A'}
- **투자금액**: ${investmentInfo.investment_amount ? investmentInfo.investment_amount.toLocaleString() : 'N/A'}원
- **보유 주식 수**: ${investmentInfo.shares || 0}주
- **보유 기간**: ${investmentInfo.holding_period || 'N/A'}
- **리스크 프로필**: ${investmentInfo.risk_profile || '중립'}
- **투자 목표**: ${investmentInfo.investment_goal || '중기 수익'}

---

## 📋 요청 사항

보정된 기술적 분석을 바탕으로 다음 내용을 포함한 **실행 가능한 투자 가이드**를 작성해주세요:

### 1️⃣ 현재 시장 상황 분석
- 종목의 현재 기술적 상태
- 추세 방향 및 강도
- 주요 지지/저항 레벨
- 거래량 특성

### 2️⃣ 매수/매도 타이밍
- **구체적인 가격대** 제시 (예: "58,000원 돌파 시 추가 매수")
- 단계별 진입/청산 전략
- 손절가 및 목표가 (1차, 2차)

### 3️⃣ 기간별 전략

**단기 (1-3개월)**
- 예상 가격 범위
- 핵심 관찰 포인트
- 대응 전략

**중기 (3-6개월)**
- 추세 전망
- 주요 이벤트 고려사항

**장기 (6-12개월)**
- 구조적 전망
- 사이클 분석 (엘리어트 파동, 코스톨라니 달걀 기준)

### 4️⃣ SNS/커뮤니티 감성 분석
(가능한 경우)
- 투자자 심리 상태
- 군중 심리 vs 스마트 머니
- 코스톨라니 달걀 국면 해석

### 5️⃣ 재무제표 핵심 지표
(해당되는 경우)
- 주요 재무 비율
- 실적 추이
- 밸류에이션

### 6️⃣ 리스크 요인
- 기술적 리스크 (패턴 실패, 지지선 붕괴 등)
- 시장 리스크
- 종목 고유 리스크

### 7️⃣ 기회 요인
- 상승 촉매
- 기술적 돌파 시나리오
- 유리한 시장 환경

### 8️⃣ 최종 투자 판단
- **매수/보유/매도** 중 하나 선택
- 신뢰도 (1-10점)
- 투자 비중 권장 (총 자산 대비 %)
- 구체적 실행 계획

---

## 🎨 작성 가이드라인

1. **투자자 관점**에서 작성 (전문 용어 최소화)
2. **구체적인 숫자**와 가격대 제시
3. **시나리오별 대응 방안** 포함
4. **객관적이고 균형잡힌** 시각 유지
5. **실행 가능한 조언** 제공

---

## 📤 출력 형식

마크다운 형식으로 작성해주세요. 이모지와 표를 활용하여 가독성을 높여주세요.

**시작해주세요!** 🚀`;

    return prompt;
  }

  /**
   * 프롬프트 복사 기능용 텍스트 생성
   */
  generateCopyablePrompt(phase = 1, investmentInfo = null) {
    if (phase === 1) {
      return this.generatePhase1Prompt();
    } else {
      // Phase 2는 검증된 데이터가 필요하므로 템플릿만 제공
      return this.generatePhase2Prompt({
        technical_indicators: {},
        elliott_wave: {},
        fibonacci: {},
        costolany_egg: {},
        validation: {}
      }, investmentInfo || {});
    }
  }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PromptGenerator;
}
