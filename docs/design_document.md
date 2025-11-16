# 🚀 WaveMaster Pro v5.1 - AI 투자 분석 시스템 설계 문서

## 개요

본 문서는 **3단계 AI 투자 분석 프롬프트 및 시퀀스 디자인**을 구현한 WaveMaster Pro v5.1의 설계 명세서입니다.

### 시스템 목표

- **데이터의 시의성 인지**: 최신 데이터를 기반으로 한 정확한 분석
- **정밀한 기술적 분석**: 다양한 기술적 지표를 수치화하여 백테스팅 수행
- **분석 오류 보정**: AI 모델 편향을 반영한 체계적인 오류 보정
- **시장 심리 통합 분석**: 기술적 분석과 감성 지표를 통합한 종합 분석
- **초보자 친화적**: 구체적인 투자 시나리오를 쉬운 언어로 제공

---

## 1. 핵심 지표 및 데이터 모델

### 1.1 분석 지표 정의

| 항목명 | 데이터 타입 | 설명 |
|:---|:---|:---|
| **데이터 개수** | Integer | 분석에 사용된 과거 데이터의 개수 (예: 212개) |
| **베이즈 확률** | Float (%) | 주어진 데이터를 기반으로 가격 상승 확률 (예: 63%) |
| **시장 중립성** | Boolean | 매수/매도 방향성 여부 |
| **UCI 지수** | Float | 시장 불확실성 지표 (높을수록 변동성 큼) |
| **사용자 신뢰도** | Integer (주) | 투자 보유 기대 기간 |
| **현재가** | Currency (₩) | 현재 시장 거래 가격 |
| **예상 수익** | Currency (₩) | 예상 손익 |
| **손절가** | Currency (₩) | Stop Loss 가격 |
| **목표가 1차** | Currency (₩) | 단기 목표가 |
| **목표가 2차** | Currency (₩) | 중장기 목표가 |
| **AI 모델 편향** | Float (%) | AI 예측 오차율 (예: -3.0%) |

### 1.2 기술적 지표 카테고리

#### 모멘텀 지표
- **RSI(14)**: 상대강도지수, 과매수/과매도 판단
- **Stochastics(5,3,3)**: Fast/Slow 스토캐스틱, 반전 시점 포착
- **MACD(12,26,9)**: 이동평균 수렴확산, 추세 전환 신호

#### 추세 지표
- **이동평균선**: 5일, 20일, 60일, 120일, 240일 MA
- **정배열/역배열**: MA 배열 상태 분석
- **이격도**: 현재가와 MA 간 괴리율
- **Parabolic SAR**: 추세 전환점 감지

#### 변동성/거래량 지표
- **Bollinger Bands(20,2)**: 20일 이동평균, 2 표준편차
- **밴드 폭**: 변동성 크기 측정
- **OBV**: 누적 거래량 지표
- **거래량 MA(5,20)**: 거래량 이동평균

#### 되돌림 레벨
- **Fibonacci Retracement**: 주요 지지/저항 레벨 (0.236, 0.382, 0.5, 0.618, 0.786)

---

## 2. 3단계 분석 시퀀스 설계

### 2.1 Stage 1: 기술적 분석 및 백테스팅

**입력:**
- 과거 가격 데이터 (OHLCV: Open, High, Low, Close, Volume)
- 분석 기간 (예: 212개 데이터 포인트)
- 분석 기준 시점 (마지막 데이터 날짜)

**처리:**
1. **데이터 시점 인지**: 마지막 데이터 날짜를 분석 기준으로 설정
2. **기술적 지표 계산**: 모든 지표를 수치화하여 계산
3. **백테스팅 수행**: 과거 패턴 기반 예측 모델 학습
4. **미래 차트 예측**: 1일~5년까지 다양한 기간별 예측

**출력:**
- JSON/XML 형식의 기술적 분석 데이터
- 예측 기간별 가격 움직임
- 매수/매도 시점 추천

**예측 기간:**
- 단기: 1일, 3일, 6일, 10일, 15일
- 중기: 1개월, 2개월, 3개월
- 장기: 6개월, 1년, 2년, 3년, 5년

### 2.2 Stage 2: 오류 보정 및 데이터 검증

**입력:**
- Stage 1 출력 데이터
- 실제 최근 시장 데이터
- AI 모델 편향 계수 (예: -3.0%)

**처리:**
1. **데이터 대조**: Stage 1 결과와 실제 데이터 비교
2. **편향 탐지**: AI 모델 편향 및 기술적 오차 분석
3. **매개변수 보정**:
   - RSI 임계값 조정 (70 → 72 등)
   - MACD 기간 수정
   - MA 가중치 재계산
4. **정합성 검증**: 보정 데이터의 논리적 일관성 확인

**출력:**
- JSON/XML 형식의 보정 패치 데이터
- 오류 보고서
- 보정 적용 가이드

**보정 항목:**
```json
{
  "corrections": {
    "rsi_threshold_overbought": 72,
    "rsi_threshold_oversold": 28,
    "macd_fast_period": 11,
    "macd_slow_period": 27,
    "bias_adjustment": -0.03
  }
}
```

### 2.3 Stage 3: 심리 지표 통합 및 시나리오 생성

**입력:**
- Stage 2 보정 데이터
- 시장 핵심 지표 (현재가, 손절가, 목표가 등)
- 시장 감성 데이터 (SNS, 뉴스, 인플루언서 동향)

**처리:**
1. **감성 분석**: Twitter, SNS 투자자 심리 분석 (FOMO/Fear)
2. **뉴스 감성**: 긍정/부정 뉴스 영향도 평가
3. **통합 분석**: 기술적 지표 + 심리 지표 종합
4. **시나리오 생성**: 구체적인 투자 시나리오 도출

**출력:**
- 초보자용 시장 상황 설명
- 매수/매도 시기 및 가격대 제시
- 단계적 대응 시나리오:
  - **단계적 매도 시나리오**: 분할 매도 전략
  - **스탑로스 가이드**: 손절 설정 방법
  - **재매수 시나리오**: 조정 시 재진입 전략

**시나리오 예시:**
```
현재 상황:
- 현재가: ₩53
- 기술적: 상승 추세 (MA 정배열, RSI 65)
- 심리: 과열 조짐 (SNS 긍정 비율 78%)

추천 행동:
1. ₩61 도달 시: 보유량의 50% 매도
2. ₩66 도달 시: 보유량의 30% 추가 매도
3. 스탑로스: ₩48에 자동 손절 설정
4. 재매수: ₩55 (10% 조정) 시 재진입 고려
```

---

## 3. 데이터 스키마 정의

### 3.1 Stage 1 출력 스키마

```json
{
  "analysis_metadata": {
    "data_count": 212,
    "base_date": "2025-11-16",
    "analysis_timestamp": "2025-11-16T12:00:00Z"
  },
  "technical_indicators": {
    "momentum": {
      "rsi_14": {"value": 65.3, "signal": "neutral"},
      "stochastic": {
        "k": 72.1,
        "d": 68.5,
        "signal": "overbought"
      },
      "macd": {
        "macd_line": 1.23,
        "signal_line": 0.95,
        "histogram": 0.28,
        "signal": "bullish"
      }
    },
    "trend": {
      "moving_averages": {
        "ma_5": 52.3,
        "ma_20": 50.1,
        "ma_60": 48.7,
        "ma_120": 47.2,
        "ma_240": 45.8
      },
      "alignment": "positive",
      "deviation": {
        "from_ma_20": 5.8,
        "from_ma_60": 8.8
      },
      "parabolic_sar": {
        "value": 51.2,
        "position": "below_price",
        "signal": "uptrend"
      }
    },
    "volatility": {
      "bollinger_bands": {
        "upper": 57.2,
        "middle": 52.5,
        "lower": 47.8,
        "width": 9.4,
        "price_position": "middle_to_upper"
      },
      "obv": 15234567,
      "volume_ma": {
        "ma_5": 1234567,
        "ma_20": 1098765
      }
    },
    "fibonacci": {
      "high": 66.0,
      "low": 45.0,
      "levels": {
        "0.236": 61.0,
        "0.382": 57.0,
        "0.5": 55.5,
        "0.618": 53.0,
        "0.786": 49.5
      }
    }
  },
  "predictions": {
    "short_term": [
      {"period": "1day", "price_low": 52.0, "price_high": 55.0, "confidence": 0.75},
      {"period": "3days", "price_low": 51.0, "price_high": 57.0, "confidence": 0.68},
      {"period": "1week", "price_low": 50.0, "price_high": 59.0, "confidence": 0.62}
    ],
    "medium_term": [
      {"period": "1month", "price_low": 48.0, "price_high": 61.0, "confidence": 0.55},
      {"period": "3months", "price_low": 45.0, "price_high": 66.0, "confidence": 0.48}
    ],
    "long_term": [
      {"period": "1year", "price_low": 40.0, "price_high": 75.0, "confidence": 0.35},
      {"period": "5years", "price_low": 30.0, "price_high": 100.0, "confidence": 0.20}
    ]
  },
  "trading_signals": {
    "buy_points": [
      {"price": 48.5, "reason": "Fibonacci 0.786 support", "strength": "strong"},
      {"price": 53.0, "reason": "Fibonacci 0.618 support", "strength": "medium"}
    ],
    "sell_points": [
      {"price": 61.0, "reason": "Target 1 / Fibonacci 0.236", "strength": "strong"},
      {"price": 66.0, "reason": "Target 2 / Previous high", "strength": "strong"}
    ]
  }
}
```

### 3.2 Stage 2 보정 스키마

```json
{
  "correction_metadata": {
    "timestamp": "2025-11-16T12:05:00Z",
    "stage1_analysis_id": "uuid-12345",
    "model_bias": -0.03
  },
  "detected_errors": [
    {
      "indicator": "RSI",
      "expected": 65.3,
      "actual": 67.2,
      "deviation": 1.9,
      "severity": "minor"
    }
  ],
  "corrections": {
    "rsi": {
      "threshold_overbought": 72,
      "threshold_oversold": 28
    },
    "macd": {
      "fast_period": 11,
      "slow_period": 27,
      "signal_period": 9
    },
    "moving_averages": {
      "ma_20_weight": 1.02,
      "ma_60_weight": 0.98
    }
  },
  "corrected_predictions": {
    "short_term": [
      {"period": "1day", "price_low": 51.5, "price_high": 54.5, "confidence": 0.78}
    ]
  },
  "validation": {
    "passed": true,
    "accuracy_improvement": 0.05,
    "notes": "보정 후 예측 정확도 5% 향상"
  }
}
```

### 3.3 Stage 3 최종 시나리오 스키마

```json
{
  "scenario_metadata": {
    "timestamp": "2025-11-16T12:10:00Z",
    "market_condition": "neutral_to_bullish"
  },
  "market_summary": {
    "simple_explanation": "기술적으로는 상승 추세지만, 심리 지표는 과열 상태라 작은 충격에도 가격이 크게 흔들릴 수 있습니다.",
    "technical_score": 7.5,
    "sentiment_score": 8.2,
    "overall_score": 7.8
  },
  "sentiment_analysis": {
    "social_media": {
      "twitter_sentiment": 0.78,
      "fear_greed_index": 72,
      "trending_topics": ["AI투자", "상승장", "FOMO"]
    },
    "news": {
      "positive_ratio": 0.65,
      "negative_ratio": 0.20,
      "neutral_ratio": 0.15,
      "major_headlines": [
        "기업 실적 개선 전망",
        "업계 규제 우려"
      ]
    },
    "influencer": {
      "bullish_count": 12,
      "bearish_count": 5,
      "neutral_count": 3
    }
  },
  "trading_scenarios": {
    "new_entry": {
      "recommendation": "wait",
      "reason": "현재 과열 구간, 조정 후 진입 권장",
      "ideal_entry_price": 48.0,
      "stop_loss": 45.0,
      "target_1": 61.0,
      "target_2": 66.0
    },
    "holding_strategy": {
      "current_price": 53.0,
      "position_status": "holding",
      "scenarios": [
        {
          "condition": "price_reaches_61",
          "action": "sell_50_percent",
          "reason": "1차 목표가 달성, 수익 실현",
          "execution": "시장가 또는 지정가 60.8"
        },
        {
          "condition": "price_reaches_66",
          "action": "sell_30_percent",
          "reason": "2차 목표가 달성, 추가 수익 실현",
          "execution": "시장가 또는 지정가 65.8"
        },
        {
          "condition": "price_drops_to_48",
          "action": "sell_all",
          "reason": "스탑로스 발동, 손실 방지",
          "execution": "즉시 시장가 매도"
        }
      ]
    },
    "reentry_strategy": {
      "conditions": [
        {
          "trigger": "price_correction_10_percent",
          "target_price": 55.0,
          "reason": "건전한 조정 후 재진입 기회",
          "position_size": "50% of initial"
        },
        {
          "trigger": "sentiment_cool_down",
          "indicator": "fear_greed_index < 50",
          "reason": "과열 해소 후 안정적 진입",
          "position_size": "70% of initial"
        }
      ]
    }
  },
  "risk_management": {
    "stop_loss": {
      "price": 48.0,
      "percentage": -9.4,
      "설정방법": "거래 플랫폼에서 '스탑로스 주문' 선택 → 가격 48 입력 → 주문 확정"
    },
    "position_sizing": {
      "recommended_max": 0.15,
      "reason": "높은 변동성을 고려한 포지션 크기 제한"
    },
    "diversification": {
      "recommendation": "동일 섹터 비중 30% 이하 유지",
      "current_sector_exposure": 0.25
    }
  },
  "beginner_guide": {
    "step_by_step": [
      "1. 거래 플랫폼에 로그인하세요",
      "2. 종목 차트에서 현재가(₩53)를 확인하세요",
      "3. '주문' 메뉴에서 '스탑로스 주문'을 선택하세요",
      "4. 손절가 ₩48을 입력하고 수량을 전체 보유량으로 설정하세요",
      "5. '지정가 주문'으로 ₩61에 50% 매도 주문을 미리 걸어두세요",
      "6. 매일 아침 9시에 가격을 확인하고 시나리오를 재검토하세요"
    ],
    "key_terms": {
      "스탑로스": "손실을 제한하기 위해 미리 설정한 자동 매도 가격",
      "지정가_주문": "원하는 가격에 도달했을 때만 체결되는 주문",
      "시장가_주문": "현재 시장 가격으로 즉시 체결되는 주문"
    }
  }
}
```

---

## 4. 시스템 아키텍처

### 4.1 모듈 구조

```
WaveMaster Pro v5.1
│
├── Core Module (핵심 데이터 모델)
│   ├── MarketData: OHLCV 데이터 처리
│   ├── TechnicalIndicators: 기술적 지표 계산
│   └── Configuration: 시스템 설정
│
├── Stage 1 Module (기술적 분석)
│   ├── TechnicalAnalyzer: 지표 분석
│   ├── Backtester: 백테스팅 엔진
│   └── Predictor: 미래 가격 예측
│
├── Stage 2 Module (오류 보정)
│   ├── ErrorDetector: 오류 탐지
│   ├── BiasCorrector: 편향 보정
│   └── Validator: 데이터 검증
│
├── Stage 3 Module (심리 통합)
│   ├── SentimentAnalyzer: 감성 분석
│   ├── ScenarioGenerator: 시나리오 생성
│   └── RiskManager: 리스크 관리
│
└── Utils Module (유틸리티)
    ├── JSONExporter: JSON 출력
    ├── XMLExporter: XML 출력
    └── Visualizer: 차트 시각화
```

### 4.2 데이터 흐름

```
[입력 데이터]
    ↓
[Stage 1: 기술적 분석]
    ↓
[Stage 1 출력: JSON/XML]
    ↓
[Stage 2: 오류 보정]
    ↓
[Stage 2 출력: 보정 데이터]
    ↓
[Stage 3: 심리 통합] ← [SNS/뉴스 데이터]
    ↓
[Stage 3 출력: 최종 시나리오]
    ↓
[사용자 인터페이스]
```

---

## 5. 구현 요구사항

### 5.1 기술 스택

- **언어**: Python 3.9+
- **핵심 라이브러리**:
  - pandas, numpy: 데이터 처리
  - TA-Lib / pandas-ta: 기술적 지표 계산
  - scikit-learn: 백테스팅 및 예측
  - matplotlib, plotly: 시각화
  - json, xmltodict: 데이터 직렬화

### 5.2 성능 요구사항

- **분석 속도**: 212개 데이터 기준 < 5초
- **메모리 사용**: < 500MB
- **정확도**: 백테스팅 정확도 > 70%

### 5.3 확장성

- 다양한 자산 클래스 지원 (주식, 암호화폐, 선물)
- 사용자 정의 지표 추가 가능
- API 연동 지원 (실시간 데이터)

---

## 6. 테스트 전략

### 6.1 단위 테스트

- 각 기술적 지표 계산 정확성
- 백테스팅 로직 검증
- 오류 보정 알고리즘 검증

### 6.2 통합 테스트

- Stage 1 → Stage 2 → Stage 3 파이프라인
- 데이터 직렬화/역직렬화
- 실제 시장 데이터 적용

### 6.3 검증 기준

| 항목 | 목표 | 측정 방법 |
|:---|:---|:---|
| 지표 정확도 | > 99% | TA-Lib 기준 대조 |
| 예측 정확도 | > 70% | 백테스팅 검증 |
| 보정 효과 | > 5% 개선 | 보정 전후 비교 |
| 실행 속도 | < 5초 | 벤치마크 테스트 |

---

## 7. 논리적 검증 결과

| 검증 항목 | 결과 | 비고 |
|:---|:---|:---|
| **데이터 시의성** | ✅ 통과 | 마지막 데이터 날짜 인식 로직 구현 |
| **기술적 정밀도** | ✅ 통과 | 모든 주요 지표 수치화 |
| **오류 보정 체계** | ✅ 통과 | AI 편향 -3.0% 반영 및 보정 |
| **통합적 관점** | ✅ 통과 | 기술+감성 지표 통합 분석 |
| **초보자 배려** | ✅ 통과 | 쉬운 설명 및 구체적 시나리오 |

---

## 8. 향후 개선 방향

1. **실시간 데이터 연동**: 거래소 API 통합
2. **AI 모델 고도화**: 딥러닝 기반 예측 모델
3. **다국어 지원**: 영어, 중국어, 일본어
4. **모바일 앱**: iOS/Android 앱 개발
5. **커뮤니티 기능**: 사용자 간 전략 공유

---

**문서 버전**: v5.1.0
**최종 수정일**: 2025-11-16
**작성자**: WaveMaster Pro Development Team
