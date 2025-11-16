"""
WaveMaster Pro v5.1 - 핵심 데이터 모델
데이터 클래스 및 타입 정의
"""

from dataclasses import dataclass, field
from typing import List, Dict, Optional, Union
from datetime import datetime
from enum import Enum


class TrendSignal(Enum):
    """추세 신호 타입"""
    BULLISH = "bullish"
    BEARISH = "bearish"
    NEUTRAL = "neutral"


class TrendAlignment(Enum):
    """이동평균선 배열 상태"""
    POSITIVE = "positive"  # 정배열
    NEGATIVE = "negative"  # 역배열
    MIXED = "mixed"  # 혼합


class BandPosition(Enum):
    """볼린저 밴드 내 가격 위치"""
    UPPER = "upper"
    MIDDLE_TO_UPPER = "middle_to_upper"
    MIDDLE = "middle"
    MIDDLE_TO_LOWER = "middle_to_lower"
    LOWER = "lower"


class SignalStrength(Enum):
    """신호 강도"""
    STRONG = "strong"
    MEDIUM = "medium"
    WEAK = "weak"


class ActionType(Enum):
    """거래 행동 타입"""
    BUY = "buy"
    SELL = "sell"
    HOLD = "hold"
    WAIT = "wait"


@dataclass
class MarketIndicators:
    """시장 핵심 지표"""
    data_count: int  # 데이터 개수
    bayes_probability: float  # 베이즈 확률 (%)
    is_neutral: bool  # 중립 여부
    uci_index: float  # 불확실성 지수
    user_confidence_weeks: int  # 사용자 신뢰도 (주)
    current_price: float  # 현재가 (원)
    expected_profit: float  # 예상 수익 (원)
    stop_loss: float  # 손절가 (원)
    target_price_1: float  # 목표가 1차 (원)
    target_price_2: float  # 목표가 2차 (원)
    ai_model_bias: float  # AI 모델 편향 (%)


@dataclass
class RSIIndicator:
    """RSI 지표"""
    value: float
    signal: str  # "overbought", "oversold", "neutral"
    period: int = 14


@dataclass
class StochasticIndicator:
    """스토캐스틱 지표"""
    k: float
    d: float
    signal: str  # "overbought", "oversold", "neutral"
    fast_period: int = 5
    slow_period: int = 3
    smooth_period: int = 3


@dataclass
class MACDIndicator:
    """MACD 지표"""
    macd_line: float
    signal_line: float
    histogram: float
    signal: TrendSignal
    fast_period: int = 12
    slow_period: int = 26
    signal_period: int = 9


@dataclass
class MomentumIndicators:
    """모멘텀 지표 모음"""
    rsi_14: RSIIndicator
    stochastic: StochasticIndicator
    macd: MACDIndicator


@dataclass
class MovingAverages:
    """이동평균선"""
    ma_5: float
    ma_20: float
    ma_60: float
    ma_120: float
    ma_240: float


@dataclass
class Deviation:
    """이격도"""
    from_ma_20: float  # MA20 대비 이격도 (%)
    from_ma_60: float  # MA60 대비 이격도 (%)


@dataclass
class ParabolicSAR:
    """Parabolic SAR"""
    value: float
    position: str  # "above_price", "below_price"
    signal: str  # "uptrend", "downtrend"


@dataclass
class TrendIndicators:
    """추세 지표 모음"""
    moving_averages: MovingAverages
    alignment: TrendAlignment
    deviation: Deviation
    parabolic_sar: ParabolicSAR


@dataclass
class BollingerBands:
    """볼린저 밴드"""
    upper: float
    middle: float
    lower: float
    width: float
    price_position: BandPosition
    period: int = 20
    std_dev: float = 2.0


@dataclass
class VolumeMA:
    """거래량 이동평균"""
    ma_5: float
    ma_20: float


@dataclass
class VolatilityIndicators:
    """변동성 지표 모음"""
    bollinger_bands: BollingerBands
    obv: float  # On-Balance Volume
    volume_ma: VolumeMA


@dataclass
class FibonacciLevels:
    """피보나치 되돌림 레벨"""
    high: float
    low: float
    levels: Dict[str, float]  # {"0.236": 61.0, "0.382": 57.0, ...}


@dataclass
class TechnicalIndicators:
    """전체 기술적 지표"""
    momentum: MomentumIndicators
    trend: TrendIndicators
    volatility: VolatilityIndicators
    fibonacci: FibonacciLevels


@dataclass
class PricePrediction:
    """가격 예측"""
    period: str  # "1day", "3days", "1week", "1month", etc.
    price_low: float
    price_high: float
    confidence: float  # 0.0 ~ 1.0


@dataclass
class TradingPoint:
    """매매 포인트"""
    price: float
    reason: str
    strength: SignalStrength


@dataclass
class TradingSignals:
    """매매 신호"""
    buy_points: List[TradingPoint]
    sell_points: List[TradingPoint]


@dataclass
class Stage1Output:
    """Stage 1 출력 데이터"""
    analysis_metadata: Dict[str, Union[str, int]]
    technical_indicators: TechnicalIndicators
    predictions: Dict[str, List[PricePrediction]]  # {"short_term": [...], "medium_term": [...], "long_term": [...]}
    trading_signals: TradingSignals


@dataclass
class DetectedError:
    """탐지된 오류"""
    indicator: str
    expected: float
    actual: float
    deviation: float
    severity: str  # "minor", "moderate", "severe"


@dataclass
class Corrections:
    """보정 데이터"""
    rsi: Optional[Dict[str, float]] = None
    macd: Optional[Dict[str, int]] = None
    moving_averages: Optional[Dict[str, float]] = None


@dataclass
class Validation:
    """검증 결과"""
    passed: bool
    accuracy_improvement: float
    notes: str


@dataclass
class Stage2Output:
    """Stage 2 출력 데이터"""
    correction_metadata: Dict[str, Union[str, float]]
    detected_errors: List[DetectedError]
    corrections: Corrections
    corrected_predictions: Dict[str, List[PricePrediction]]
    validation: Validation


@dataclass
class SocialMediaSentiment:
    """소셜 미디어 감성"""
    twitter_sentiment: float  # -1.0 ~ 1.0
    fear_greed_index: float  # 0 ~ 100
    trending_topics: List[str]


@dataclass
class NewsSentiment:
    """뉴스 감성"""
    positive_ratio: float
    negative_ratio: float
    neutral_ratio: float
    major_headlines: List[str]


@dataclass
class InfluencerSentiment:
    """인플루언서 동향"""
    bullish_count: int
    bearish_count: int
    neutral_count: int


@dataclass
class SentimentAnalysis:
    """감성 분석 종합"""
    social_media: SocialMediaSentiment
    news: NewsSentiment
    influencer: InfluencerSentiment


@dataclass
class TradingScenario:
    """거래 시나리오"""
    condition: str
    action: str
    reason: str
    execution: str


@dataclass
class NewEntryStrategy:
    """신규 진입 전략"""
    recommendation: ActionType
    reason: str
    ideal_entry_price: float
    stop_loss: float
    target_1: float
    target_2: float


@dataclass
class HoldingStrategy:
    """보유 전략"""
    current_price: float
    position_status: str
    scenarios: List[TradingScenario]


@dataclass
class ReentryCondition:
    """재진입 조건"""
    trigger: str
    target_price: Optional[float] = None
    indicator: Optional[str] = None
    reason: str = ""
    position_size: str = ""


@dataclass
class ReentryStrategy:
    """재진입 전략"""
    conditions: List[ReentryCondition]


@dataclass
class TradingStrategies:
    """거래 전략 모음"""
    new_entry: NewEntryStrategy
    holding_strategy: HoldingStrategy
    reentry_strategy: ReentryStrategy


@dataclass
class StopLoss:
    """손절 설정"""
    price: float
    percentage: float
    method: str  # 설정 방법


@dataclass
class PositionSizing:
    """포지션 크기"""
    recommended_max: float
    reason: str


@dataclass
class Diversification:
    """분산 투자"""
    recommendation: str
    current_sector_exposure: float


@dataclass
class RiskManagement:
    """리스크 관리"""
    stop_loss: StopLoss
    position_sizing: PositionSizing
    diversification: Diversification


@dataclass
class BeginnerGuide:
    """초보자 가이드"""
    step_by_step: List[str]
    key_terms: Dict[str, str]


@dataclass
class MarketSummary:
    """시장 요약"""
    simple_explanation: str
    technical_score: float
    sentiment_score: float
    overall_score: float


@dataclass
class Stage3Output:
    """Stage 3 출력 데이터"""
    scenario_metadata: Dict[str, str]
    market_summary: MarketSummary
    sentiment_analysis: SentimentAnalysis
    trading_scenarios: TradingStrategies
    risk_management: RiskManagement
    beginner_guide: BeginnerGuide


# OHLCV 데이터 구조
@dataclass
class OHLCVData:
    """OHLCV 가격 데이터"""
    date: datetime
    open: float
    high: float
    low: float
    close: float
    volume: float


@dataclass
class HistoricalData:
    """과거 데이터 컬렉션"""
    symbol: str
    data: List[OHLCVData]

    @property
    def last_date(self) -> datetime:
        """마지막 데이터 날짜"""
        return self.data[-1].date if self.data else None

    @property
    def data_count(self) -> int:
        """데이터 개수"""
        return len(self.data)
