"""
WaveMaster Pro v5.1 - 설정 파일
시스템 전역 설정 관리
"""

from dataclasses import dataclass
from typing import Dict


@dataclass
class TechnicalConfig:
    """기술적 지표 설정"""
    # RSI
    rsi_period: int = 14
    rsi_overbought: float = 70.0
    rsi_oversold: float = 30.0

    # Stochastic
    stoch_fast_period: int = 5
    stoch_slow_period: int = 3
    stoch_smooth_period: int = 3
    stoch_overbought: float = 80.0
    stoch_oversold: float = 20.0

    # MACD
    macd_fast_period: int = 12
    macd_slow_period: int = 26
    macd_signal_period: int = 9

    # Moving Averages
    ma_periods: list = None

    def __post_init__(self):
        if self.ma_periods is None:
            self.ma_periods = [5, 20, 60, 120, 240]

    # Bollinger Bands
    bb_period: int = 20
    bb_std_dev: float = 2.0

    # Volume MA
    volume_ma_short: int = 5
    volume_ma_long: int = 20

    # Fibonacci Levels
    fib_levels: list = None

    def __post_init__(self):
        if self.fib_levels is None:
            self.fib_levels = [0.236, 0.382, 0.5, 0.618, 0.786]


@dataclass
class BacktestConfig:
    """백테스팅 설정"""
    train_test_split: float = 0.7  # 70% 학습, 30% 테스트
    min_confidence: float = 0.5  # 최소 신뢰도
    prediction_periods: Dict[str, int] = None

    def __post_init__(self):
        if self.prediction_periods is None:
            self.prediction_periods = {
                "1day": 1,
                "3days": 3,
                "1week": 7,
                "10days": 10,
                "15days": 15,
                "1month": 30,
                "2months": 60,
                "3months": 90,
                "6months": 180,
                "1year": 365,
                "2years": 730,
                "3years": 1095,
                "5years": 1825
            }


@dataclass
class CorrectionConfig:
    """오류 보정 설정"""
    deviation_threshold_minor: float = 2.0  # 2% 이하: minor
    deviation_threshold_moderate: float = 5.0  # 5% 이하: moderate
    # 5% 초과: severe

    max_correction_iterations: int = 3
    target_accuracy_improvement: float = 0.05  # 5% 개선 목표


@dataclass
class SentimentConfig:
    """감성 분석 설정"""
    twitter_weight: float = 0.4
    news_weight: float = 0.4
    influencer_weight: float = 0.2

    fear_greed_threshold_greed: float = 70.0
    fear_greed_threshold_fear: float = 30.0


@dataclass
class RiskConfig:
    """리스크 관리 설정"""
    max_position_size: float = 0.2  # 전체 포트폴리오의 20%
    max_sector_exposure: float = 0.3  # 동일 섹터 30%
    default_stop_loss_percent: float = 0.10  # 10% 손절


@dataclass
class SystemConfig:
    """시스템 전역 설정"""
    technical: TechnicalConfig = None
    backtest: BacktestConfig = None
    correction: CorrectionConfig = None
    sentiment: SentimentConfig = None
    risk: RiskConfig = None

    def __post_init__(self):
        if self.technical is None:
            self.technical = TechnicalConfig()
        if self.backtest is None:
            self.backtest = BacktestConfig()
        if self.correction is None:
            self.correction = CorrectionConfig()
        if self.sentiment is None:
            self.sentiment = SentimentConfig()
        if self.risk is None:
            self.risk = RiskConfig()


# 기본 설정 인스턴스
DEFAULT_CONFIG = SystemConfig()
