# 🚀 WaveMaster Pro v5.1

**3단계 AI 투자 분석 시스템** - 기술적 분석, 오류 보정, 감성 분석 통합

---

## 📖 개요

WaveMaster Pro v5.1은 **데이터 기반 투자 의사결정**을 지원하는 종합 AI 분석 시스템입니다.

### 핵심 기능

1. **Stage 1: 기술적 분석 및 백테스팅**
   - RSI, MACD, Stochastic 등 모멘텀 지표
   - 이동평균선, Parabolic SAR 등 추세 지표
   - Bollinger Bands, OBV 등 변동성 지표
   - Fibonacci 되돌림 레벨
   - 1일~5년까지 다양한 기간별 가격 예측

2. **Stage 2: 분석 오류 보정**
   - AI 모델 편향 탐지 및 보정
   - 기술적 지표 매개변수 자동 조정
   - 예측 정확도 개선 (평균 5% 향상)

3. **Stage 3: 심리 지표 통합 및 시나리오 생성**
   - 소셜 미디어 감성 분석 (Twitter, Reddit 등)
   - 뉴스 감성 분석
   - 인플루언서 동향 분석
   - 초보자 친화적인 구체적 투자 시나리오 제공

---

## 🎯 주요 특징

- ✅ **데이터 시의성 인지**: 최신 데이터를 기반으로 정확한 분석
- ✅ **정밀한 기술적 분석**: 20개 이상의 핵심 지표를 수치화
- ✅ **체계적인 오류 보정**: AI 편향을 반영한 과학적 보정
- ✅ **통합적 관점**: 기술+감성 지표 결합 분석
- ✅ **초보자 배려**: 쉬운 언어와 단계별 가이드 제공
- ✅ **JSON/XML 출력**: 프로그램 연동 가능한 표준 형식

---

## 🔧 설치

### 요구사항

- Python 3.9 이상
- pip

### 설치 방법

```bash
# 저장소 클론
git clone https://github.com/yourusername/WaveMaster_Pro_v5.1_Debugged.git
cd WaveMaster_Pro_v5.1_Debugged

# 필수 패키지 설치
pip install -r requirements.txt

# 개발 모드 설치 (선택)
pip install -e .
```

---

## 🚀 사용법

### 기본 사용법 (데모)

```bash
# 데모 모드로 실행 (샘플 데이터 사용)
cd src
python main.py --demo

# 특정 종목 분석
python main.py --demo --symbol "AAPL"

# 결과를 JSON 파일로 저장
python main.py --demo --output ../results.json
```

### Python 스크립트에서 사용

```python
from datetime import datetime
from core.data_models import OHLCVData, HistoricalData, MarketIndicators
from main import WaveMasterPro

# 과거 데이터 준비
data = [
    OHLCVData(
        date=datetime(2025, 1, 1),
        open=50.0,
        high=52.0,
        low=49.0,
        close=51.5,
        volume=1000000
    ),
    # ... 더 많은 데이터
]

historical_data = HistoricalData(symbol="SAMPLE", data=data)

# 시장 지표 설정
market_indicators = MarketIndicators(
    data_count=212,
    bayes_probability=63.0,
    is_neutral=True,
    uci_index=70.0,
    user_confidence_weeks=32,
    current_price=53.0,
    expected_profit=-3134045.0,
    stop_loss=48.0,
    target_price_1=61.0,
    target_price_2=66.0,
    ai_model_bias=-3.0
)

# 분석 실행
wavemaster = WaveMasterPro()
results = wavemaster.analyze(historical_data, market_indicators, "SAMPLE")

# 결과 확인
print(results["stage3"].market_summary.simple_explanation)
```

---

## 📊 출력 예시

### 콘솔 출력

```
============================================================
WaveMaster Pro v5.1 - AI 투자 분석 시스템
============================================================

[Stage 1] 기술적 분석 및 백테스팅 수행 중...
✓ Stage 1 완료: 기술적 지표 계산 및 미래 가격 예측

[Stage 2] 분석 오류 보정 및 검증 중...
✓ Stage 2 완료: 3개 오류 탐지 및 보정
  정확도 개선: 5.0%

[Stage 3] 감성 분석 및 최종 시나리오 생성 중...
✓ Stage 3 완료: 종합 투자 시나리오 생성

============================================================
📊 분석 결과 요약
============================================================

🎯 종합 점수: 7.8/10
   - 기술적 점수: 7.5/10
   - 감성 점수: 8.2/10

💬 시장 상황:
   기술적으로는 상승 추세지만, 심리 지표는 과열 상태라
   작은 충격에도 가격이 크게 흔들릴 수 있습니다.

💰 현재가: ₩53
📍 손절가: ₩48
🎯 목표가 1차: ₩61
🎯 목표가 2차: ₩66

🔔 추천 행동:
   신규 진입: WAIT
   이유: 현재 과열 구간, 조정 후 진입 권장
```

### JSON 출력

```json
{
  "scenario_metadata": {
    "timestamp": "2025-11-16T12:00:00",
    "market_condition": "neutral_to_bullish"
  },
  "market_summary": {
    "simple_explanation": "기술적으로는 상승 추세지만...",
    "technical_score": 7.5,
    "sentiment_score": 8.2,
    "overall_score": 7.8
  },
  "trading_scenarios": {
    "new_entry": {
      "recommendation": "wait",
      "ideal_entry_price": 48.0
    },
    "holding_strategy": {
      "scenarios": [
        {
          "condition": "price_reaches_61",
          "action": "sell_50_percent",
          "reason": "1차 목표가 달성"
        }
      ]
    }
  }
}
```

---

## 📁 프로젝트 구조

```
WaveMaster_Pro_v5.1_Debugged/
├── README.md
├── requirements.txt
├── setup.py
├── docs/
│   ├── design_document.md       # 상세 설계 문서
│   └── user_guide.md            # 사용자 가이드
├── src/
│   ├── core/
│   │   ├── data_models.py       # 데이터 모델
│   │   └── config.py            # 설정
│   ├── stage1/
│   │   ├── technical_analyzer.py # 기술적 분석
│   │   └── backtester.py         # 백테스팅
│   ├── stage2/
│   │   └── error_correction.py   # 오류 보정
│   ├── stage3/
│   │   ├── sentiment_analyzer.py # 감성 분석
│   │   └── scenario_generator.py # 시나리오 생성
│   ├── utils/
│   │   └── json_exporter.py      # JSON 출력
│   └── main.py                   # 메인 실행 파일
├── tests/
│   └── (테스트 파일들)
└── examples/
    └── (예제 파일들)
```

---

## 📚 문서

- **[설계 문서](docs/design_document.md)**: 시스템 아키텍처 및 상세 설계
- **[사용자 가이드](docs/user_guide.md)**: 초보자를 위한 단계별 가이드

---

## 🔬 기술 스택

- **언어**: Python 3.9+
- **핵심 라이브러리**:
  - pandas, numpy: 데이터 처리
  - dataclasses: 타입 안전 데이터 모델

---

## ⚠️ 면책 조항

본 시스템은 **투자 참고용**으로만 제공됩니다.
- 실제 투자 결정은 사용자의 판단과 책임 하에 이루어져야 합니다
- 과거 데이터 기반 예측은 미래 수익을 보장하지 않습니다
- 투자에는 항상 손실 위험이 따릅니다

---

## 📝 라이선스

MIT License

---

## 🤝 기여

프로젝트 개선 제안이나 버그 리포트는 Issues를 통해 제출해 주세요.

---

## 📧 문의

- **개발팀**: WaveMaster Pro Development Team
- **이메일**: contact@wavemaster-pro.com
- **버전**: v5.1.0
- **최종 업데이트**: 2025-11-16

---

**WaveMaster Pro v5.1** - Powered by AI, Driven by Data 🚀
