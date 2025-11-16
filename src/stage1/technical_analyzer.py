"""
WaveMaster Pro v5.1 - Stage 1: 기술적 분석
기술적 지표 계산 및 분석
"""

import pandas as pd
import numpy as np
from typing import List, Dict
from datetime import datetime

from ..core.data_models import (
    OHLCVData, HistoricalData,
    RSIIndicator, StochasticIndicator, MACDIndicator, MomentumIndicators,
    MovingAverages, Deviation, ParabolicSAR, TrendIndicators,
    BollingerBands, VolumeMA, VolatilityIndicators,
    FibonacciLevels, TechnicalIndicators,
    TrendSignal, TrendAlignment, BandPosition, SignalStrength,
    TradingPoint, TradingSignals
)
from ..core.config import TechnicalConfig, DEFAULT_CONFIG


class TechnicalAnalyzer:
    """기술적 분석 엔진"""

    def __init__(self, config: TechnicalConfig = None):
        self.config = config or DEFAULT_CONFIG.technical

    def analyze(self, historical_data: HistoricalData) -> TechnicalIndicators:
        """
        전체 기술적 분석 수행

        Args:
            historical_data: 과거 가격 데이터

        Returns:
            TechnicalIndicators: 계산된 모든 기술적 지표
        """
        df = self._to_dataframe(historical_data)

        # 각 카테고리별 지표 계산
        momentum = self._calculate_momentum(df)
        trend = self._calculate_trend(df)
        volatility = self._calculate_volatility(df)
        fibonacci = self._calculate_fibonacci(df)

        return TechnicalIndicators(
            momentum=momentum,
            trend=trend,
            volatility=volatility,
            fibonacci=fibonacci
        )

    def _to_dataframe(self, historical_data: HistoricalData) -> pd.DataFrame:
        """OHLCVData를 pandas DataFrame으로 변환"""
        data = []
        for ohlcv in historical_data.data:
            data.append({
                'date': ohlcv.date,
                'open': ohlcv.open,
                'high': ohlcv.high,
                'low': ohlcv.low,
                'close': ohlcv.close,
                'volume': ohlcv.volume
            })
        df = pd.DataFrame(data)
        df.set_index('date', inplace=True)
        return df

    # ========== 모멘텀 지표 ==========

    def _calculate_momentum(self, df: pd.DataFrame) -> MomentumIndicators:
        """모멘텀 지표 계산"""
        rsi = self._calculate_rsi(df)
        stochastic = self._calculate_stochastic(df)
        macd = self._calculate_macd(df)

        return MomentumIndicators(
            rsi_14=rsi,
            stochastic=stochastic,
            macd=macd
        )

    def _calculate_rsi(self, df: pd.DataFrame) -> RSIIndicator:
        """RSI 계산"""
        period = self.config.rsi_period
        delta = df['close'].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()

        rs = gain / loss
        rsi = 100 - (100 / (1 + rs))
        rsi_value = rsi.iloc[-1]

        # 신호 판단
        if rsi_value >= self.config.rsi_overbought:
            signal = "overbought"
        elif rsi_value <= self.config.rsi_oversold:
            signal = "oversold"
        else:
            signal = "neutral"

        return RSIIndicator(
            value=round(rsi_value, 2),
            signal=signal,
            period=period
        )

    def _calculate_stochastic(self, df: pd.DataFrame) -> StochasticIndicator:
        """Stochastic Oscillator 계산"""
        fast_period = self.config.stoch_fast_period
        slow_period = self.config.stoch_slow_period

        # Fast %K
        low_min = df['low'].rolling(window=fast_period).min()
        high_max = df['high'].rolling(window=fast_period).max()
        fast_k = 100 * (df['close'] - low_min) / (high_max - low_min)

        # Slow %K (Fast %K의 이동평균)
        slow_k = fast_k.rolling(window=slow_period).mean()

        # %D (Slow %K의 이동평균)
        d = slow_k.rolling(window=slow_period).mean()

        k_value = slow_k.iloc[-1]
        d_value = d.iloc[-1]

        # 신호 판단
        if k_value >= self.config.stoch_overbought:
            signal = "overbought"
        elif k_value <= self.config.stoch_oversold:
            signal = "oversold"
        else:
            signal = "neutral"

        return StochasticIndicator(
            k=round(k_value, 2),
            d=round(d_value, 2),
            signal=signal,
            fast_period=fast_period,
            slow_period=slow_period,
            smooth_period=self.config.stoch_smooth_period
        )

    def _calculate_macd(self, df: pd.DataFrame) -> MACDIndicator:
        """MACD 계산"""
        fast = self.config.macd_fast_period
        slow = self.config.macd_slow_period
        signal_period = self.config.macd_signal_period

        # MACD Line = 12일 EMA - 26일 EMA
        ema_fast = df['close'].ewm(span=fast, adjust=False).mean()
        ema_slow = df['close'].ewm(span=slow, adjust=False).mean()
        macd_line = ema_fast - ema_slow

        # Signal Line = MACD의 9일 EMA
        signal_line = macd_line.ewm(span=signal_period, adjust=False).mean()

        # Histogram = MACD - Signal
        histogram = macd_line - signal_line

        macd_value = macd_line.iloc[-1]
        signal_value = signal_line.iloc[-1]
        hist_value = histogram.iloc[-1]

        # 신호 판단
        if macd_value > signal_value and hist_value > 0:
            signal = TrendSignal.BULLISH
        elif macd_value < signal_value and hist_value < 0:
            signal = TrendSignal.BEARISH
        else:
            signal = TrendSignal.NEUTRAL

        return MACDIndicator(
            macd_line=round(macd_value, 2),
            signal_line=round(signal_value, 2),
            histogram=round(hist_value, 2),
            signal=signal,
            fast_period=fast,
            slow_period=slow,
            signal_period=signal_period
        )

    # ========== 추세 지표 ==========

    def _calculate_trend(self, df: pd.DataFrame) -> TrendIndicators:
        """추세 지표 계산"""
        ma = self._calculate_moving_averages(df)
        alignment = self._determine_alignment(ma, df['close'].iloc[-1])
        deviation = self._calculate_deviation(ma, df['close'].iloc[-1])
        sar = self._calculate_parabolic_sar(df)

        return TrendIndicators(
            moving_averages=ma,
            alignment=alignment,
            deviation=deviation,
            parabolic_sar=sar
        )

    def _calculate_moving_averages(self, df: pd.DataFrame) -> MovingAverages:
        """이동평균선 계산"""
        mas = {}
        for period in self.config.ma_periods:
            mas[f'ma_{period}'] = df['close'].rolling(window=period).mean().iloc[-1]

        return MovingAverages(
            ma_5=round(mas.get('ma_5', 0), 2),
            ma_20=round(mas.get('ma_20', 0), 2),
            ma_60=round(mas.get('ma_60', 0), 2),
            ma_120=round(mas.get('ma_120', 0), 2),
            ma_240=round(mas.get('ma_240', 0), 2)
        )

    def _determine_alignment(self, ma: MovingAverages, current_price: float) -> TrendAlignment:
        """이동평균선 배열 상태 판단"""
        # 정배열: 단기 > 중기 > 장기
        is_positive = (
            ma.ma_5 > ma.ma_20 > ma.ma_60 > ma.ma_120 > ma.ma_240
        )

        # 역배열: 장기 > 중기 > 단기
        is_negative = (
            ma.ma_240 > ma.ma_120 > ma.ma_60 > ma.ma_20 > ma.ma_5
        )

        if is_positive:
            return TrendAlignment.POSITIVE
        elif is_negative:
            return TrendAlignment.NEGATIVE
        else:
            return TrendAlignment.MIXED

    def _calculate_deviation(self, ma: MovingAverages, current_price: float) -> Deviation:
        """이격도 계산"""
        dev_20 = ((current_price - ma.ma_20) / ma.ma_20) * 100 if ma.ma_20 > 0 else 0
        dev_60 = ((current_price - ma.ma_60) / ma.ma_60) * 100 if ma.ma_60 > 0 else 0

        return Deviation(
            from_ma_20=round(dev_20, 2),
            from_ma_60=round(dev_60, 2)
        )

    def _calculate_parabolic_sar(self, df: pd.DataFrame) -> ParabolicSAR:
        """Parabolic SAR 계산 (단순화된 버전)"""
        # 실제로는 복잡한 알고리즘이지만, 여기서는 단순화
        # 실무에서는 TA-Lib 등의 라이브러리 사용 권장

        # 현재 추세 판단 (최근 5일 가격 변화)
        recent_trend = df['close'].iloc[-5:].diff().mean()

        if recent_trend > 0:
            # 상승 추세: SAR은 가격 아래
            sar_value = df['low'].iloc[-5:].min()
            position = "below_price"
            signal = "uptrend"
        else:
            # 하락 추세: SAR은 가격 위
            sar_value = df['high'].iloc[-5:].max()
            position = "above_price"
            signal = "downtrend"

        return ParabolicSAR(
            value=round(sar_value, 2),
            position=position,
            signal=signal
        )

    # ========== 변동성 지표 ==========

    def _calculate_volatility(self, df: pd.DataFrame) -> VolatilityIndicators:
        """변동성 지표 계산"""
        bb = self._calculate_bollinger_bands(df)
        obv = self._calculate_obv(df)
        vol_ma = self._calculate_volume_ma(df)

        return VolatilityIndicators(
            bollinger_bands=bb,
            obv=obv,
            volume_ma=vol_ma
        )

    def _calculate_bollinger_bands(self, df: pd.DataFrame) -> BollingerBands:
        """볼린저 밴드 계산"""
        period = self.config.bb_period
        std_dev = self.config.bb_std_dev

        # 중간 밴드 (SMA)
        middle = df['close'].rolling(window=period).mean()

        # 표준편차
        std = df['close'].rolling(window=period).std()

        # 상단/하단 밴드
        upper = middle + (std * std_dev)
        lower = middle - (std * std_dev)

        upper_value = upper.iloc[-1]
        middle_value = middle.iloc[-1]
        lower_value = lower.iloc[-1]
        current_price = df['close'].iloc[-1]

        # 밴드 폭
        width = upper_value - lower_value

        # 가격 위치 판단
        bb_range = upper_value - lower_value
        if bb_range > 0:
            position_pct = (current_price - lower_value) / bb_range

            if position_pct >= 0.8:
                price_pos = BandPosition.UPPER
            elif position_pct >= 0.6:
                price_pos = BandPosition.MIDDLE_TO_UPPER
            elif position_pct >= 0.4:
                price_pos = BandPosition.MIDDLE
            elif position_pct >= 0.2:
                price_pos = BandPosition.MIDDLE_TO_LOWER
            else:
                price_pos = BandPosition.LOWER
        else:
            price_pos = BandPosition.MIDDLE

        return BollingerBands(
            upper=round(upper_value, 2),
            middle=round(middle_value, 2),
            lower=round(lower_value, 2),
            width=round(width, 2),
            price_position=price_pos,
            period=period,
            std_dev=std_dev
        )

    def _calculate_obv(self, df: pd.DataFrame) -> float:
        """On-Balance Volume 계산"""
        obv = 0
        obv_values = []

        for i in range(len(df)):
            if i == 0:
                obv_values.append(df['volume'].iloc[i])
            else:
                if df['close'].iloc[i] > df['close'].iloc[i - 1]:
                    obv += df['volume'].iloc[i]
                elif df['close'].iloc[i] < df['close'].iloc[i - 1]:
                    obv -= df['volume'].iloc[i]
                obv_values.append(obv)

        return round(obv_values[-1], 2)

    def _calculate_volume_ma(self, df: pd.DataFrame) -> VolumeMA:
        """거래량 이동평균 계산"""
        ma_5 = df['volume'].rolling(window=self.config.volume_ma_short).mean().iloc[-1]
        ma_20 = df['volume'].rolling(window=self.config.volume_ma_long).mean().iloc[-1]

        return VolumeMA(
            ma_5=round(ma_5, 2),
            ma_20=round(ma_20, 2)
        )

    # ========== 피보나치 되돌림 ==========

    def _calculate_fibonacci(self, df: pd.DataFrame) -> FibonacciLevels:
        """피보나치 되돌림 레벨 계산"""
        # 최근 52주(약 1년) 고점/저점 찾기
        lookback = min(252, len(df))  # 최대 1년
        recent_data = df.tail(lookback)

        high = recent_data['high'].max()
        low = recent_data['low'].min()

        # 피보나치 레벨 계산
        diff = high - low
        levels = {}

        for level in self.config.fib_levels:
            levels[str(level)] = round(high - (diff * level), 2)

        return FibonacciLevels(
            high=round(high, 2),
            low=round(low, 2),
            levels=levels
        )

    # ========== 매매 신호 생성 ==========

    def generate_trading_signals(
        self,
        technical_indicators: TechnicalIndicators,
        current_price: float,
        target_1: float,
        target_2: float,
        stop_loss: float
    ) -> TradingSignals:
        """
        기술적 지표를 바탕으로 매매 신호 생성

        Args:
            technical_indicators: 계산된 기술적 지표
            current_price: 현재가
            target_1: 1차 목표가
            target_2: 2차 목표가
            stop_loss: 손절가

        Returns:
            TradingSignals: 매수/매도 포인트
        """
        buy_points = []
        sell_points = []

        fib = technical_indicators.fibonacci

        # 매수 포인트 (지지선)
        # 1. 손절가 근처
        buy_points.append(TradingPoint(
            price=stop_loss,
            reason=f"Stop Loss / Strong support at ₩{stop_loss}",
            strength=SignalStrength.STRONG
        ))

        # 2. Fibonacci 0.618 (황금 비율)
        fib_618 = fib.levels.get('0.618', 0)
        if fib_618 > 0:
            buy_points.append(TradingPoint(
                price=fib_618,
                reason=f"Fibonacci 0.618 support (Golden Ratio)",
                strength=SignalStrength.STRONG
            ))

        # 3. Fibonacci 0.786
        fib_786 = fib.levels.get('0.786', 0)
        if fib_786 > 0:
            buy_points.append(TradingPoint(
                price=fib_786,
                reason=f"Fibonacci 0.786 support",
                strength=SignalStrength.MEDIUM
            ))

        # 4. 볼린저 밴드 하단
        bb_lower = technical_indicators.volatility.bollinger_bands.lower
        buy_points.append(TradingPoint(
            price=bb_lower,
            reason=f"Bollinger Band Lower (Oversold territory)",
            strength=SignalStrength.MEDIUM
        ))

        # 매도 포인트 (저항선)
        # 1. 1차 목표가
        sell_points.append(TradingPoint(
            price=target_1,
            reason=f"Target Price 1 / Fibonacci resistance",
            strength=SignalStrength.STRONG
        ))

        # 2. 2차 목표가
        sell_points.append(TradingPoint(
            price=target_2,
            reason=f"Target Price 2 / Previous high",
            strength=SignalStrength.STRONG
        ))

        # 3. Fibonacci 0.236
        fib_236 = fib.levels.get('0.236', 0)
        if fib_236 > 0:
            sell_points.append(TradingPoint(
                price=fib_236,
                reason=f"Fibonacci 0.236 resistance",
                strength=SignalStrength.MEDIUM
            ))

        # 4. 볼린저 밴드 상단
        bb_upper = technical_indicators.volatility.bollinger_bands.upper
        sell_points.append(TradingPoint(
            price=bb_upper,
            reason=f"Bollinger Band Upper (Overbought territory)",
            strength=SignalStrength.MEDIUM
        ))

        # 가격순 정렬
        buy_points.sort(key=lambda x: x.price)
        sell_points.sort(key=lambda x: x.price)

        return TradingSignals(
            buy_points=buy_points,
            sell_points=sell_points
        )
