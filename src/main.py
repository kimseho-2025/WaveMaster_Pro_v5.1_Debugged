#!/usr/bin/env python3
"""
WaveMaster Pro v5.1 - 메인 실행 파일
3단계 AI 투자 분석 시스템
"""

import argparse
import sys
from datetime import datetime
from typing import Optional

from core.data_models import (
    OHLCVData, HistoricalData, MarketIndicators, Stage1Output
)
from core.config import SystemConfig
from stage1 import TechnicalAnalyzer, Backtester
from stage2 import ErrorCorrector
from stage3 import SentimentAnalyzer, ScenarioGenerator
from utils import JSONExporter


class WaveMasterPro:
    """WaveMaster Pro 메인 클래스"""

    def __init__(self, config: Optional[SystemConfig] = None):
        self.config = config or SystemConfig()

        # 각 Stage 엔진 초기화
        self.technical_analyzer = TechnicalAnalyzer(self.config.technical)
        self.backtester = Backtester(self.config.backtest)
        self.error_corrector = ErrorCorrector(
            self.config.correction,
            self.config.technical
        )
        self.sentiment_analyzer = SentimentAnalyzer(self.config.sentiment)
        self.scenario_generator = ScenarioGenerator(
            self.config.risk,
            self.config.sentiment
        )

    def analyze(
        self,
        historical_data: HistoricalData,
        market_indicators: MarketIndicators,
        symbol: str = "SYMBOL"
    ) -> dict:
        """
        전체 3단계 분석 수행

        Args:
            historical_data: 과거 가격 데이터
            market_indicators: 시장 지표
            symbol: 종목 심볼

        Returns:
            dict: 각 Stage 결과
        """
        print("=" * 60)
        print("WaveMaster Pro v5.1 - AI 투자 분석 시스템")
        print("=" * 60)
        print()

        # ========== Stage 1: 기술적 분석 ==========
        print("[Stage 1] 기술적 분석 및 백테스팅 수행 중...")
        technical_indicators = self.technical_analyzer.analyze(historical_data)
        predictions = self.backtester.predict_prices(historical_data, technical_indicators)
        trading_signals = self.technical_analyzer.generate_trading_signals(
            technical_indicators,
            market_indicators.current_price,
            market_indicators.target_price_1,
            market_indicators.target_price_2,
            market_indicators.stop_loss
        )

        stage1_output = Stage1Output(
            analysis_metadata={
                "data_count": historical_data.data_count,
                "base_date": historical_data.last_date.strftime("%Y-%m-%d"),
                "analysis_timestamp": datetime.now().isoformat()
            },
            technical_indicators=technical_indicators,
            predictions=predictions,
            trading_signals=trading_signals
        )
        print("✓ Stage 1 완료: 기술적 지표 계산 및 미래 가격 예측")
        print()

        # ========== Stage 2: 오류 보정 ==========
        print("[Stage 2] 분석 오류 보정 및 검증 중...")
        stage2_output = self.error_corrector.correct_analysis(
            stage1_output,
            historical_data,
            market_indicators
        )
        print(f"✓ Stage 2 완료: {len(stage2_output.detected_errors)}개 오류 탐지 및 보정")
        print(f"  정확도 개선: {stage2_output.validation.accuracy_improvement*100:.1f}%")
        print()

        # ========== Stage 3: 심리 지표 통합 및 시나리오 생성 ==========
        print("[Stage 3] 감성 분석 및 최종 시나리오 생성 중...")
        stage3_output = self.scenario_generator.generate_final_scenario(
            stage2_output,
            market_indicators,
            symbol
        )
        print("✓ Stage 3 완료: 종합 투자 시나리오 생성")
        print()

        # 결과 출력
        self._print_summary(stage3_output, market_indicators)

        return {
            "stage1": stage1_output,
            "stage2": stage2_output,
            "stage3": stage3_output
        }

    def _print_summary(self, stage3_output, market_indicators):
        """결과 요약 출력"""
        print("=" * 60)
        print("📊 분석 결과 요약")
        print("=" * 60)
        print()

        summary = stage3_output.market_summary
        print(f"🎯 종합 점수: {summary.overall_score:.1f}/10")
        print(f"   - 기술적 점수: {summary.technical_score:.1f}/10")
        print(f"   - 감성 점수: {summary.sentiment_score:.1f}/10")
        print()

        print("💬 시장 상황:")
        print(f"   {summary.simple_explanation}")
        print()

        print(f"💰 현재가: ₩{market_indicators.current_price:,.0f}")
        print(f"📍 손절가: ₩{market_indicators.stop_loss:,.0f}")
        print(f"🎯 목표가 1차: ₩{market_indicators.target_price_1:,.0f}")
        print(f"🎯 목표가 2차: ₩{market_indicators.target_price_2:,.0f}")
        print()

        print("🔔 추천 행동:")
        new_entry = stage3_output.trading_scenarios.new_entry
        print(f"   신규 진입: {new_entry.recommendation.value.upper()}")
        print(f"   이유: {new_entry.reason}")
        print()

        print("📋 보유 전략 (매도 시나리오):")
        for i, scenario in enumerate(stage3_output.trading_scenarios.holding_strategy.scenarios[:3], 1):
            print(f"   {i}. {scenario.reason}")
            print(f"      행동: {scenario.action}")
        print()

        print("=" * 60)


def load_sample_data() -> tuple:
    """샘플 데이터 로드 (예시)"""
    import random

    # 샘플 OHLCV 데이터 생성 (212일)
    data = []
    base_price = 50.0
    base_date = datetime(2025, 1, 1)

    for i in range(212):
        # 랜덤 워크로 가격 생성
        change = random.uniform(-0.03, 0.03)
        base_price *= (1 + change)

        date = base_date.replace(day=1) + timedelta(days=i)
        open_price = base_price * random.uniform(0.98, 1.02)
        high_price = base_price * random.uniform(1.0, 1.05)
        low_price = base_price * random.uniform(0.95, 1.0)
        close_price = base_price
        volume = random.randint(1000000, 5000000)

        data.append(OHLCVData(
            date=date,
            open=round(open_price, 2),
            high=round(high_price, 2),
            low=round(low_price, 2),
            close=round(close_price, 2),
            volume=volume
        ))

    historical_data = HistoricalData(symbol="SAMPLE", data=data)

    # 사용자 제공 시장 지표
    current_price = data[-1].close
    market_indicators = MarketIndicators(
        data_count=212,
        bayes_probability=63.0,
        is_neutral=True,
        uci_index=70.0,
        user_confidence_weeks=32,
        current_price=current_price,
        expected_profit=-3134045.0,
        stop_loss=current_price * 0.91,  # 9% 아래
        target_price_1=current_price * 1.15,  # 15% 위
        target_price_2=current_price * 1.25,  # 25% 위
        ai_model_bias=-3.0
    )

    return historical_data, market_indicators


def main():
    """메인 함수"""
    parser = argparse.ArgumentParser(
        description="WaveMaster Pro v5.1 - 3단계 AI 투자 분석 시스템"
    )
    parser.add_argument(
        "--data",
        type=str,
        help="과거 가격 데이터 파일 (CSV)"
    )
    parser.add_argument(
        "--symbol",
        type=str,
        default="SAMPLE",
        help="종목 심볼"
    )
    parser.add_argument(
        "--output",
        type=str,
        help="결과 출력 파일 (JSON)"
    )
    parser.add_argument(
        "--demo",
        action="store_true",
        help="데모 모드 (샘플 데이터 사용)"
    )

    args = parser.parse_args()

    # WaveMaster Pro 초기화
    wavemaster = WaveMasterPro()

    if args.demo or not args.data:
        # 데모 모드: 샘플 데이터 사용
        print("📌 데모 모드: 샘플 데이터를 사용합니다.")
        print()
        historical_data, market_indicators = load_sample_data()
    else:
        # 실제 데이터 로드
        # TODO: CSV 파일 로드 구현
        print(f"데이터 파일 로드: {args.data}")
        # historical_data, market_indicators = load_from_csv(args.data)
        sys.exit("CSV 로드 기능은 아직 구현되지 않았습니다. --demo 옵션을 사용하세요.")

    # 분석 수행
    results = wavemaster.analyze(
        historical_data,
        market_indicators,
        args.symbol
    )

    # JSON 출력
    if args.output:
        print(f"결과를 {args.output}에 저장 중...")
        JSONExporter.export_to_file(results["stage3"], args.output)
        print(f"✓ 저장 완료: {args.output}")
    else:
        print()
        print("=" * 60)
        print("📄 JSON 출력 (Stage 3 최종 결과):")
        print("=" * 60)
        print(JSONExporter.export_to_json(results["stage3"], pretty=True))


if __name__ == "__main__":
    from datetime import timedelta
    main()
