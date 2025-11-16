"""
WaveMaster Pro v5.1 - Stage 3: 시나리오 생성
기술적 분석과 감성 분석을 통합하여 구체적인 투자 시나리오 생성
"""

from typing import List, Dict
from datetime import datetime

from ..core.data_models import (
    Stage2Output, Stage3Output, MarketIndicators, SentimentAnalysis,
    MarketSummary, TradingStrategies, RiskManagement, BeginnerGuide,
    NewEntryStrategy, HoldingStrategy, ReentryStrategy,
    TradingScenario, ReentryCondition,
    StopLoss, PositionSizing, Diversification,
    ActionType
)
from ..core.config import RiskConfig, SentimentConfig, DEFAULT_CONFIG
from .sentiment_analyzer import SentimentAnalyzer


class ScenarioGenerator:
    """투자 시나리오 생성 엔진"""

    def __init__(
        self,
        risk_config: RiskConfig = None,
        sentiment_config: SentimentConfig = None
    ):
        self.risk_config = risk_config or DEFAULT_CONFIG.risk
        self.sentiment_config = sentiment_config or DEFAULT_CONFIG.sentiment
        self.sentiment_analyzer = SentimentAnalyzer(sentiment_config)

    def generate_final_scenario(
        self,
        stage2_output: Stage2Output,
        market_indicators: MarketIndicators,
        symbol: str = "SYMBOL"
    ) -> Stage3Output:
        """
        최종 투자 시나리오 생성

        Args:
            stage2_output: Stage 2 보정 데이터
            market_indicators: 시장 지표
            symbol: 종목 심볼

        Returns:
            Stage3Output: 최종 시나리오
        """
        # 1. 감성 분석
        sentiment_analysis = self.sentiment_analyzer.analyze_sentiment(symbol)
        sentiment_score = self.sentiment_analyzer.calculate_sentiment_score(sentiment_analysis)

        # 2. 기술적 점수 계산
        technical_score = self._calculate_technical_score(stage2_output, market_indicators)

        # 3. 종합 점수
        overall_score = (technical_score + sentiment_score) / 2

        # 4. 시장 요약
        market_summary = self._create_market_summary(
            technical_score,
            sentiment_score,
            overall_score,
            market_indicators
        )

        # 5. 거래 전략 생성
        trading_scenarios = self._create_trading_strategies(
            stage2_output,
            market_indicators,
            sentiment_score,
            overall_score
        )

        # 6. 리스크 관리
        risk_management = self._create_risk_management(market_indicators)

        # 7. 초보자 가이드
        beginner_guide = self._create_beginner_guide(
            market_indicators,
            trading_scenarios
        )

        # Stage 3 출력
        return Stage3Output(
            scenario_metadata={
                "timestamp": datetime.now().isoformat(),
                "market_condition": self._determine_market_condition(overall_score)
            },
            market_summary=market_summary,
            sentiment_analysis=sentiment_analysis,
            trading_scenarios=trading_scenarios,
            risk_management=risk_management,
            beginner_guide=beginner_guide
        )

    def _calculate_technical_score(
        self,
        stage2_output: Stage2Output,
        market_indicators: MarketIndicators
    ) -> float:
        """기술적 점수 계산 (0-10)"""
        # 보정된 예측의 평균 신뢰도 기반
        all_predictions = []
        for pred_list in stage2_output.corrected_predictions.values():
            all_predictions.extend(pred_list)

        if not all_predictions:
            return 5.0

        avg_confidence = sum(p.confidence for p in all_predictions) / len(all_predictions)

        # 신뢰도를 0-10 점수로 변환
        technical_score = avg_confidence * 10

        return round(technical_score, 1)

    def _determine_market_condition(self, overall_score: float) -> str:
        """시장 상황 판단"""
        if overall_score >= 7.5:
            return "bullish"
        elif overall_score >= 6.0:
            return "neutral_to_bullish"
        elif overall_score >= 4.0:
            return "neutral"
        elif overall_score >= 2.5:
            return "neutral_to_bearish"
        else:
            return "bearish"

    def _create_market_summary(
        self,
        technical_score: float,
        sentiment_score: float,
        overall_score: float,
        market_indicators: MarketIndicators
    ) -> MarketSummary:
        """시장 요약 생성"""
        # 쉬운 언어로 설명 생성
        explanation = self._generate_simple_explanation(
            technical_score,
            sentiment_score,
            market_indicators
        )

        return MarketSummary(
            simple_explanation=explanation,
            technical_score=technical_score,
            sentiment_score=sentiment_score,
            overall_score=overall_score
        )

    def _generate_simple_explanation(
        self,
        technical_score: float,
        sentiment_score: float,
        market_indicators: MarketIndicators
    ) -> str:
        """초보자용 쉬운 설명 생성"""
        tech_interp = self.sentiment_analyzer.interpret_sentiment(technical_score)
        sent_interp = self.sentiment_analyzer.interpret_sentiment(sentiment_score)

        # UCI 지수 해석
        uci_level = "높아" if market_indicators.uci_index > 60 else "보통이며" if market_indicators.uci_index > 40 else "낮아"

        explanation = (
            f"기술적 지표는 {tech_interp} 상태이고, "
            f"시장 심리는 {sent_interp} 상태입니다. "
            f"시장 불확실성(UCI {market_indicators.uci_index})이 {uci_level}, "
        )

        if sentiment_score > 7.5 and technical_score > 7.0:
            explanation += "과열 조짐이 보이므로 작은 충격에도 가격이 크게 흔들릴 수 있습니다."
        elif sentiment_score < 4.0 and technical_score < 4.0:
            explanation += "투자 심리가 위축되어 있어 추가 하락 가능성을 주의해야 합니다."
        else:
            explanation += "비교적 안정적인 투자 환경이지만 신중한 접근이 필요합니다."

        return explanation

    def _create_trading_strategies(
        self,
        stage2_output: Stage2Output,
        market_indicators: MarketIndicators,
        sentiment_score: float,
        overall_score: float
    ) -> TradingStrategies:
        """거래 전략 생성"""
        # 1. 신규 진입 전략
        new_entry = self._create_new_entry_strategy(
            market_indicators,
            sentiment_score,
            overall_score
        )

        # 2. 보유 전략
        holding_strategy = self._create_holding_strategy(
            market_indicators,
            stage2_output,
            sentiment_score
        )

        # 3. 재진입 전략
        reentry_strategy = self._create_reentry_strategy(
            market_indicators,
            sentiment_score
        )

        return TradingStrategies(
            new_entry=new_entry,
            holding_strategy=holding_strategy,
            reentry_strategy=reentry_strategy
        )

    def _create_new_entry_strategy(
        self,
        market_indicators: MarketIndicators,
        sentiment_score: float,
        overall_score: float
    ) -> NewEntryStrategy:
        """신규 진입 전략"""
        current_price = market_indicators.current_price

        # 진입 권장 여부 판단
        if overall_score >= 6.5 and sentiment_score < 8.0:
            recommendation = ActionType.BUY
            reason = "기술적 지표와 심리 지표 모두 긍정적이며, 과열 구간은 아님"
            ideal_entry = current_price
        elif overall_score >= 5.5:
            recommendation = ActionType.WAIT
            reason = "현재 중립적 구간, 조정 후 진입 권장"
            ideal_entry = current_price * 0.95  # 5% 조정 후
        else:
            recommendation = ActionType.WAIT
            reason = "현재 약세 또는 과열 구간, 추가 조정 대기"
            ideal_entry = market_indicators.stop_loss * 1.05  # 손절가 위 5%

        return NewEntryStrategy(
            recommendation=recommendation,
            reason=reason,
            ideal_entry_price=round(ideal_entry, 2),
            stop_loss=market_indicators.stop_loss,
            target_1=market_indicators.target_price_1,
            target_2=market_indicators.target_price_2
        )

    def _create_holding_strategy(
        self,
        market_indicators: MarketIndicators,
        stage2_output: Stage2Output,
        sentiment_score: float
    ) -> HoldingStrategy:
        """보유 전략 - 단계적 매도 시나리오"""
        scenarios = []

        current_price = market_indicators.current_price
        target_1 = market_indicators.target_price_1
        target_2 = market_indicators.target_price_2
        stop_loss = market_indicators.stop_loss

        # 시나리오 1: 1차 목표가 도달
        scenarios.append(TradingScenario(
            condition=f"price_reaches_{int(target_1)}",
            action="sell_50_percent",
            reason=f"1차 목표가 ₩{target_1} 달성, 수익 실현",
            execution=f"시장가 또는 지정가 ₩{target_1 * 0.995:.0f} (0.5% 안전 마진)"
        ))

        # 시나리오 2: 2차 목표가 도달
        scenarios.append(TradingScenario(
            condition=f"price_reaches_{int(target_2)}",
            action="sell_30_percent",
            reason=f"2차 목표가 ₩{target_2} 달성, 추가 수익 실현",
            execution=f"시장가 또는 지정가 ₩{target_2 * 0.995:.0f} (0.5% 안전 마진)"
        ))

        # 시나리오 3: 스탑로스
        scenarios.append(TradingScenario(
            condition=f"price_drops_to_{int(stop_loss)}",
            action="sell_all",
            reason=f"스탑로스 ₩{stop_loss} 발동, 손실 방지",
            execution="즉시 시장가 매도 (지체하지 말 것)"
        ))

        # 시나리오 4: 과열 시 일부 매도
        if sentiment_score > 8.0:
            scenarios.append(TradingScenario(
                condition="sentiment_overheating",
                action="sell_20_percent",
                reason="시장 심리 과열 (공포탐욕지수 > 80), 위험 축소",
                execution=f"현재가 ₩{current_price}에 시장가 매도"
            ))

        return HoldingStrategy(
            current_price=current_price,
            position_status="holding",
            scenarios=scenarios
        )

    def _create_reentry_strategy(
        self,
        market_indicators: MarketIndicators,
        sentiment_score: float
    ) -> ReentryStrategy:
        """재진입 전략"""
        conditions = []

        current_price = market_indicators.current_price

        # 조건 1: 가격 조정 후 재진입
        correction_10pct = current_price * 0.90
        conditions.append(ReentryCondition(
            trigger="price_correction_10_percent",
            target_price=round(correction_10pct, 2),
            reason="건전한 10% 조정 후 재진입 기회",
            position_size="초기 포지션의 50%"
        ))

        # 조건 2: 심리 지표 냉각
        if sentiment_score > 7.0:
            conditions.append(ReentryCondition(
                trigger="sentiment_cool_down",
                indicator="fear_greed_index < 50",
                reason="과열 해소 후 안정적 진입",
                position_size="초기 포지션의 70%"
            ))

        # 조건 3: 1차 목표 도달 후 재조정
        target_1 = market_indicators.target_price_1
        reentry_after_target = target_1 * 0.93  # 7% 조정
        conditions.append(ReentryCondition(
            trigger="reentry_after_target_1_correction",
            target_price=round(reentry_after_target, 2),
            reason=f"1차 목표 ₩{target_1} 도달 후 7% 조정 시 재진입",
            position_size="이전 매도량의 50%"
        ))

        return ReentryStrategy(conditions=conditions)

    def _create_risk_management(
        self,
        market_indicators: MarketIndicators
    ) -> RiskManagement:
        """리스크 관리 전략"""
        current_price = market_indicators.current_price
        stop_loss_price = market_indicators.stop_loss

        # 손절 비율 계산
        stop_loss_pct = ((stop_loss_price - current_price) / current_price) * 100

        stop_loss = StopLoss(
            price=stop_loss_price,
            percentage=round(stop_loss_pct, 1),
            method=(
                f"1. 거래 플랫폼 로그인\n"
                f"2. 해당 종목 선택\n"
                f"3. '조건부 주문' 또는 '스탑로스 주문' 메뉴 선택\n"
                f"4. 발동 가격: ₩{stop_loss_price}\n"
                f"5. 주문 수량: 전체 보유량\n"
                f"6. 주문 유형: 시장가\n"
                f"7. 주문 확정"
            )
        )

        position_sizing = PositionSizing(
            recommended_max=self.risk_config.max_position_size,
            reason=f"높은 변동성(UCI {market_indicators.uci_index})을 고려한 포지션 크기 제한"
        )

        # 현재 섹터 노출도 (예시)
        current_exposure = 0.25  # 25%

        diversification = Diversification(
            recommendation=f"동일 섹터 비중 {self.risk_config.max_sector_exposure*100:.0f}% 이하 유지",
            current_sector_exposure=current_exposure
        )

        return RiskManagement(
            stop_loss=stop_loss,
            position_sizing=position_sizing,
            diversification=diversification
        )

    def _create_beginner_guide(
        self,
        market_indicators: MarketIndicators,
        trading_strategies: TradingStrategies
    ) -> BeginnerGuide:
        """초보자 가이드"""
        target_1 = market_indicators.target_price_1
        stop_loss = market_indicators.stop_loss

        step_by_step = [
            "1. 거래 플랫폼에 로그인하세요",
            f"2. 종목 차트에서 현재가(₩{market_indicators.current_price})를 확인하세요",
            "3. '주문' 메뉴에서 '조건부 주문' 또는 '스탑로스 주문'을 선택하세요",
            f"4. 손절가 ₩{stop_loss}을 입력하고 수량을 전체 보유량으로 설정하세요",
            f"5. '지정가 주문'으로 ₩{target_1}에 50% 매도 주문을 미리 걸어두세요",
            "6. 매일 아침 9시에 가격을 확인하고 시나리오를 재검토하세요",
            "7. 감정적 판단을 피하고, 미리 설정한 전략을 따르세요",
            "8. 뉴스와 공시를 주기적으로 확인하여 돌발 변수에 대비하세요"
        ]

        key_terms = {
            "스탑로스": "손실을 제한하기 위해 미리 설정한 자동 매도 가격입니다. 가격이 이 수준에 도달하면 자동으로 매도됩니다.",
            "지정가_주문": "원하는 가격에 도달했을 때만 체결되는 주문입니다. 정확한 가격에 매매하고 싶을 때 사용합니다.",
            "시장가_주문": "현재 시장 가격으로 즉시 체결되는 주문입니다. 빠르게 매매하고 싶을 때 사용하지만, 가격은 보장되지 않습니다.",
            "포지션_크기": "전체 투자금 중 특정 종목에 투자하는 비율입니다. 분산 투자를 위해 한 종목에 너무 많이 투자하지 않는 것이 중요합니다.",
            "이격도": "현재 가격과 이동평균선 사이의 거리를 백분율로 나타낸 것입니다. 이격도가 크면 조정 가능성이 높습니다."
        }

        return BeginnerGuide(
            step_by_step=step_by_step,
            key_terms=key_terms
        )
