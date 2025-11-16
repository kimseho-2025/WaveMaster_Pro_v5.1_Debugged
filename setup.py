"""
WaveMaster Pro v5.1 - Setup Script
"""

from setuptools import setup, find_packages

with open("README.md", "r", encoding="utf-8") as fh:
    long_description = fh.read()

setup(
    name="wavemaster-pro",
    version="5.1.0",
    author="WaveMaster Pro Development Team",
    description="3단계 AI 투자 분석 시스템 - 기술적 분석, 오류 보정, 감성 분석 통합",
    long_description=long_description,
    long_description_content_type="text/markdown",
    url="https://github.com/yourusername/WaveMaster_Pro_v5.1_Debugged",
    packages=find_packages(where="src"),
    package_dir={"": "src"},
    classifiers=[
        "Development Status :: 4 - Beta",
        "Intended Audience :: Financial and Insurance Industry",
        "Topic :: Office/Business :: Financial :: Investment",
        "License :: OSI Approved :: MIT License",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.9",
        "Programming Language :: Python :: 3.10",
        "Programming Language :: Python :: 3.11",
    ],
    python_requires=">=3.9",
    install_requires=[
        "pandas>=2.0.0",
        "numpy>=1.24.0",
        "python-dateutil>=2.8.0",
    ],
    extras_require={
        "dev": [
            "pytest>=7.4.0",
            "pytest-cov>=4.1.0",
        ],
        "viz": [
            "matplotlib>=3.7.0",
            "plotly>=5.14.0",
        ],
    },
    entry_points={
        "console_scripts": [
            "wavemaster=main:main",
        ],
    },
)
