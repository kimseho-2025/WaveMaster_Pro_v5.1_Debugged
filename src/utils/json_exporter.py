"""
WaveMaster Pro v5.1 - JSON 출력 유틸리티
분석 결과를 JSON 형식으로 출력
"""

import json
from typing import Any, Dict
from datetime import datetime
from dataclasses import asdict, is_dataclass
from enum import Enum


class JSONExporter:
    """JSON 출력 클래스"""

    @staticmethod
    def export_to_json(data: Any, pretty: bool = True) -> str:
        """
        데이터를 JSON 문자열로 변환

        Args:
            data: 변환할 데이터 (dataclass, dict 등)
            pretty: 들여쓰기 여부

        Returns:
            str: JSON 문자열
        """
        # dataclass를 dict로 변환
        if is_dataclass(data):
            dict_data = JSONExporter._dataclass_to_dict(data)
        elif isinstance(data, dict):
            dict_data = data
        else:
            dict_data = {"data": str(data)}

        # JSON 변환
        if pretty:
            return json.dumps(dict_data, indent=2, ensure_ascii=False, default=str)
        else:
            return json.dumps(dict_data, ensure_ascii=False, default=str)

    @staticmethod
    def export_to_file(data: Any, filepath: str, pretty: bool = True):
        """
        데이터를 JSON 파일로 저장

        Args:
            data: 저장할 데이터
            filepath: 파일 경로
            pretty: 들여쓰기 여부
        """
        json_str = JSONExporter.export_to_json(data, pretty)

        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(json_str)

    @staticmethod
    def _dataclass_to_dict(obj: Any) -> Dict:
        """dataclass를 dict로 재귀적으로 변환"""
        if is_dataclass(obj):
            result = {}
            for key, value in asdict(obj).items():
                result[key] = JSONExporter._convert_value(value)
            return result
        else:
            return JSONExporter._convert_value(obj)

    @staticmethod
    def _convert_value(value: Any) -> Any:
        """값 변환 (Enum, datetime 등 처리)"""
        if isinstance(value, Enum):
            return value.value
        elif isinstance(value, datetime):
            return value.isoformat()
        elif isinstance(value, dict):
            return {k: JSONExporter._convert_value(v) for k, v in value.items()}
        elif isinstance(value, list):
            return [JSONExporter._convert_value(item) for item in value]
        elif is_dataclass(value):
            return JSONExporter._dataclass_to_dict(value)
        else:
            return value


class JSONSchemaGenerator:
    """JSON 스키마 생성 클래스"""

    @staticmethod
    def generate_stage1_schema() -> Dict:
        """Stage 1 출력 JSON 스키마"""
        return {
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Stage1 Technical Analysis Output",
            "type": "object",
            "properties": {
                "analysis_metadata": {
                    "type": "object",
                    "properties": {
                        "data_count": {"type": "integer"},
                        "base_date": {"type": "string", "format": "date"},
                        "analysis_timestamp": {"type": "string", "format": "date-time"}
                    },
                    "required": ["data_count", "base_date", "analysis_timestamp"]
                },
                "technical_indicators": {
                    "type": "object",
                    "properties": {
                        "momentum": {"type": "object"},
                        "trend": {"type": "object"},
                        "volatility": {"type": "object"},
                        "fibonacci": {"type": "object"}
                    }
                },
                "predictions": {
                    "type": "object",
                    "properties": {
                        "short_term": {"type": "array"},
                        "medium_term": {"type": "array"},
                        "long_term": {"type": "array"}
                    }
                },
                "trading_signals": {
                    "type": "object",
                    "properties": {
                        "buy_points": {"type": "array"},
                        "sell_points": {"type": "array"}
                    }
                }
            },
            "required": ["analysis_metadata", "technical_indicators", "predictions", "trading_signals"]
        }

    @staticmethod
    def generate_stage3_schema() -> Dict:
        """Stage 3 최종 시나리오 JSON 스키마"""
        return {
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Stage3 Final Investment Scenario Output",
            "type": "object",
            "properties": {
                "scenario_metadata": {"type": "object"},
                "market_summary": {"type": "object"},
                "sentiment_analysis": {"type": "object"},
                "trading_scenarios": {"type": "object"},
                "risk_management": {"type": "object"},
                "beginner_guide": {"type": "object"}
            },
            "required": [
                "scenario_metadata",
                "market_summary",
                "sentiment_analysis",
                "trading_scenarios",
                "risk_management",
                "beginner_guide"
            ]
        }
