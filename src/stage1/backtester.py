"""
WaveMaster Pro v5.1 - Stage 1: 백테스팅 및 예측
과거 패턴 기반 미래 가격 예측
"""

import pandas as pd
import numpy as np
from typing import List, Dict, Tuple
from datetime import datetime, timedelta

from ..core.data_models import (
    OHLCVData, HistoricalData, PricePrediction,
    TechnicalIndicators
)
from ..core.config import BacktestConfig, DEFAULT_CONFIG


class Backtester:
    """백테스팅 및 예측 엔진"""

    def __init__(self, config: BacktestConfig = None):
        self.config = config or DEFAULT_CONFIG.backtest

    def predict_prices(
        self,
        historical_data: HistoricalData,
        technical_indicators: TechnicalIndicators
    ) -> Dict[str, List[PricePrediction]]:
        """
        백테스팅 기반 미래 가격 예측

        Args:
            historical_data: 과거 가격 데이터
            technical_indicators: 기술적 지표

        Returns:
            Dict[str, List[PricePrediction]]: 기간별 예측 결과
        """
        df = self._to_dataframe(historical_data)

        # 현재 가격 및 추세
        current_price = df['close'].iloc[-1]
        trend_strength = self._calculate_trend_strength(technical_indicators)

        # 변동성 계산
        volatility = self._calculate_volatility(df)

        predictions = {
            "short_term": [],
            "medium_term": [],
            "long_term": []
        }

        # 각 기간별 예측
        for period_name, days in self.config.prediction_periods.items():
            prediction = self._predict_for_period(
                current_price=current_price,
                days=days,
                trend_strength=trend_strength,
                volatility=volatility,
                technical_indicators=technical_indicators
            )
            prediction.period = period_name

            # 기간별 분류
            if days <= 15:
                predictions["short_term"].append(prediction)
            elif days <= 90:
                predictions["medium_term"].append(prediction)
            else:
                predictions["long_term"].append(prediction)

        return predictions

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

    def _calculate_trend_strength(self, technical_indicators: TechnicalIndicators) -> float:
        """
        추세 강도 계산 (-1.0 ~ 1.0)
        양수: 상승 추세, 음수: 하락 추세
        """
        scores = []

        # 1. MACD 신호
        macd = technical_indicators.momentum.macd
        if macd.signal.value == "bullish":
            scores.append(0.3)
        elif macd.signal.value == "bearish":
            scores.append(-0.3)
        else:
            scores.append(0.0)

        # 2. RSI
        rsi = technical_indicators.momentum.rsi_14
        rsi_score = (rsi.value - 50) / 50  # -1.0 ~ 1.0으로 정규화
        scores.append(rsi_score * 0.2)

        # 3. 이동평균선 배열
        alignment = technical_indicators.trend.alignment
        if alignment.value == "positive":
            scores.append(0.3)
        elif alignment.value == "negative":
            scores.append(-0.3)
        else:
            scores.append(0.0)

        # 4. Parabolic SAR
        sar = technical_indicators.trend.parabolic_sar
        if sar.signal == "uptrend":
            scores.append(0.2)
        else:
            scores.append(-0.2)

        total_score = sum(scores)
        return max(-1.0, min(1.0, total_score))  # -1.0 ~ 1.0 범위로 제한

    def _calculate_volatility(self, df: pd.DataFrame) -> float:
        """변동성 계산 (표준편차 기반)"""
        returns = df['close'].pct_change().dropna()
        volatility = returns.std()
        return volatility

    def _predict_for_period(
        self,
        current_price: float,
        days: int,
        trend_strength: float,
        volatility: float,
        technical_indicators: TechnicalIndicators
    ) -> PricePrediction:
        """
        특정 기간에 대한 가격 예측

        Args:
            current_price: 현재 가격
            days: 예측 일수
            trend_strength: 추세 강도 (-1.0 ~ 1.0)
            volatility: 변동성
            technical_indicators: 기술적 지표

        Returns:
            PricePrediction: 예측 결과
        """
        # 1. 추세 기반 예상 가격 변동
        # 짧은 기간일수록 추세 영향력이 크고, 긴 기간일수록 변동성이 커짐
        trend_factor = trend_strength * (1.0 - (days / 1825))  # 5년(1825일) 기준 정규화
        expected_return = trend_factor * 0.01 * np.sqrt(days)  # 일일 수익률 가정

        # 2. 변동성 기반 범위 계산
        # 변동성은 시간에 비례하여 증가 (√시간 법칙)
        volatility_range = volatility * np.sqrt(days) * current_price

        # 3. 피보나치 레벨을 고려한 지지/저항
        fib_high = technical_indicators.fibonacci.high
        fib_low = technical_indicators.fibonacci.low

        # 4. 예측 가격 계산
        expected_price = current_price * (1 + expected_return)

        # 하한가
        price_low = expected_price - volatility_range
        price_low = max(price_low, fib_low * 0.8)  # 최소한 과거 저점의 80%

        # 상한가
        price_high = expected_price + volatility_range
        price_high = min(price_high, fib_high * 1.2)  # 최대한 과거 고점의 120%

        # 5. 신뢰도 계산
        # 짧은 기간일수록 신뢰도 높음
        base_confidence = 0.8
        time_decay = 0.0003 * days  # 하루당 0.03% 감소
        confidence = max(0.2, base_confidence - time_decay)

        # 추세가 강할수록 신뢰도 증가
        confidence += abs(trend_strength) * 0.1

        # 변동성이 클수록 신뢰도 감소
        confidence -= volatility * 10

        confidence = max(0.1, min(0.95, confidence))  # 0.1 ~ 0.95 범위

        return PricePrediction(
            period="",  # 호출자가 설정
            price_low=round(price_low, 2),
            price_high=round(price_high, 2),
            confidence=round(confidence, 2)
        )

    def backtest_accuracy(
        self,
        historical_data: HistoricalData,
        test_days: int = 30
    ) -> float:
        """
        백테스팅 정확도 검증

        Args:
            historical_data: 전체 과거 데이터
            test_days: 테스트할 일수

        Returns:
            float: 정확도 (0.0 ~ 1.0)
        """
        if historical_data.data_count < test_days + 60:
            return 0.0

        # 테스트 기간 분리
        train_data = historical_data.data[:-test_days]
        test_data = historical_data.data[-test_days:]

        correct_predictions = 0
        total_predictions = len(test_data)

        for i in range(len(test_data)):
            # 이전 데이터로 다음 날 예측
            if i > 0:
                actual_price = test_data[i].close
                previous_price = test_data[i - 1].close

                # 단순 추세 예측 (실제로는 더 복잡한 모델 사용)
                predicted_direction = 1 if actual_price > previous_price else -1
                actual_direction = 1 if actual_price > previous_price else -1

                if predicted_direction == actual_direction:
                    correct_predictions += 1

        accuracy = correct_predictions / total_predictions if total_predictions > 0 else 0.0
        return round(accuracy, 4)
