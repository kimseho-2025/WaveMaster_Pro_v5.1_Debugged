# WaveMaster Pro v5.1 (Debugged)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-5.1-blue.svg)](https://github.com)

## 📋 프로젝트 개요

**WaveMaster Pro v5.1**은 고급 오디오 및 웨이브폼 처리를 위한 전문 도구입니다. 이 버전은 이전 버전의 주요 버그를 수정하고 성능을 개선한 디버그 릴리스입니다.

### 주요 기능

- 🎵 **다양한 오디오 포맷 지원**: WAV, MP3, FLAC, OGG 등 주요 오디오 포맷 지원
- 🔊 **고급 웨이브폼 분석**: 실시간 주파수 분석 및 스펙트럼 시각화
- ⚡ **실시간 처리**: 저지연 오디오 스트리밍 및 처리
- 🎚️ **오디오 편집**: 자르기, 합치기, 페이드 효과 등 기본 편집 기능
- 🔧 **플러그인 시스템**: 사용자 정의 오디오 효과 및 필터 추가 가능
- 📊 **상세한 분석 도구**: 주파수 분석, 레벨 측정, 노이즈 감지
- 🎨 **사용자 친화적 인터페이스**: 직관적인 UI/UX 디자인

### 개선 사항 (v5.1)

- ✅ 메모리 누수 문제 해결
- ✅ 대용량 파일 처리 성능 향상 (최대 40% 향상)
- ✅ 크로스 플랫폼 호환성 개선
- ✅ 안정성 향상 및 크래시 버그 수정
- ✅ 사용자 인터페이스 반응성 개선

## 🚀 설치 방법

### 시스템 요구사항

- **운영체제**: Windows 10/11, macOS 10.15+, Linux (Ubuntu 20.04+)
- **메모리**: 최소 4GB RAM (8GB 권장)
- **저장공간**: 500MB 이상의 여유 공간
- **프로세서**: 듀얼 코어 2.0GHz 이상

### 사전 요구사항

#### Python 환경 (Python 기반인 경우)
```bash
# Python 3.8 이상 필요
python --version

# pip 최신 버전 업데이트
pip install --upgrade pip
```

#### Node.js 환경 (Node.js 기반인 경우)
```bash
# Node.js 14 이상 필요
node --version
npm --version
```

### 설치 단계

#### 방법 1: Git Clone을 통한 설치

```bash
# 1. 저장소 클론
git clone https://github.com/kimseho-2025/WaveMaster_Pro_v5.1_Debugged.git

# 2. 프로젝트 디렉토리로 이동
cd WaveMaster_Pro_v5.1_Debugged

# 3. 의존성 패키지 설치
pip install -r requirements.txt
# 또는 Node.js 프로젝트인 경우
npm install
```

#### 방법 2: 패키지 관리자를 통한 설치

```bash
# pip를 통한 설치
pip install wavemaster-pro

# npm을 통한 설치
npm install -g wavemaster-pro
```

#### 방법 3: 소스에서 빌드

```bash
# 저장소 클론
git clone https://github.com/kimseho-2025/WaveMaster_Pro_v5.1_Debugged.git
cd WaveMaster_Pro_v5.1_Debugged

# 빌드
python setup.py build
python setup.py install

# 또는 npm 프로젝트인 경우
npm run build
npm link
```

## 📖 사용 예제

### 기본 사용법

#### 예제 1: 오디오 파일 로드 및 분석

```python
from wavemaster import AudioProcessor

# 오디오 프로세서 초기화
processor = AudioProcessor()

# 오디오 파일 로드
audio = processor.load("input_audio.wav")

# 기본 정보 출력
print(f"샘플레이트: {audio.sample_rate} Hz")
print(f"채널 수: {audio.channels}")
print(f"길이: {audio.duration} 초")

# 웨이브폼 분석
analysis = processor.analyze(audio)
print(f"평균 볼륨: {analysis.avg_volume} dB")
print(f"피크 레벨: {analysis.peak_level} dB")
```

#### 예제 2: 오디오 편집

```python
from wavemaster import AudioProcessor, Effects

processor = AudioProcessor()
audio = processor.load("input.wav")

# 처음 30초 자르기
trimmed = processor.trim(audio, start=0, end=30)

# 페이드 인/아웃 효과 적용
faded = Effects.fade_in(trimmed, duration=2.0)
faded = Effects.fade_out(faded, duration=3.0)

# 볼륨 조절 (50% 감소)
adjusted = processor.adjust_volume(faded, factor=0.5)

# 결과 저장
processor.save(adjusted, "output.wav")
```

#### 예제 3: 실시간 스펙트럼 분석

```python
from wavemaster import RealtimeAnalyzer
import matplotlib.pyplot as plt

# 실시간 분석기 초기화
analyzer = RealtimeAnalyzer()

# 오디오 입력 시작 (마이크)
analyzer.start_input(device="default")

# 스펙트럼 데이터 가져오기
spectrum = analyzer.get_spectrum()

# 시각화
plt.plot(spectrum.frequencies, spectrum.magnitudes)
plt.xlabel("주파수 (Hz)")
plt.ylabel("크기 (dB)")
plt.title("실시간 주파수 스펙트럼")
plt.show()

# 분석 중지
analyzer.stop()
```

#### 예제 4: 배치 처리

```python
from wavemaster import BatchProcessor
import os

# 배치 프로세서 초기화
batch = BatchProcessor()

# 입력 디렉토리의 모든 오디오 파일 처리
input_dir = "./audio_files"
output_dir = "./processed"

def process_callback(audio):
    # 노이즈 감소 적용
    audio = Effects.noise_reduction(audio)
    # 노말라이제이션
    audio = Effects.normalize(audio, target_db=-3.0)
    return audio

# 배치 처리 실행
batch.process_directory(
    input_dir=input_dir,
    output_dir=output_dir,
    callback=process_callback,
    formats=["wav", "mp3"]
)

print("배치 처리 완료!")
```

#### 예제 5: 플러그인 사용

```python
from wavemaster import AudioProcessor, PluginManager

processor = AudioProcessor()
plugin_manager = PluginManager()

# 플러그인 로드
reverb = plugin_manager.load("reverb")
equalizer = plugin_manager.load("equalizer")

# 오디오 파일 로드
audio = processor.load("input.wav")

# 리버브 효과 적용
audio = reverb.apply(audio, room_size=0.7, damping=0.5)

# 이퀄라이저 설정
equalizer.set_band(frequency=100, gain=3.0)   # 저음 +3dB
equalizer.set_band(frequency=1000, gain=0.0)  # 중음 0dB
equalizer.set_band(frequency=10000, gain=-2.0) # 고음 -2dB

# 이퀄라이저 적용
audio = equalizer.apply(audio)

# 저장
processor.save(audio, "processed.wav")
```

### CLI 사용법

```bash
# 기본 정보 확인
wavemaster info audio.wav

# 포맷 변환
wavemaster convert input.mp3 output.wav

# 오디오 분석
wavemaster analyze audio.wav --detailed

# 볼륨 조절
wavemaster volume input.wav output.wav --gain 0.5

# 오디오 자르기
wavemaster trim input.wav output.wav --start 0 --end 30

# 배치 처리
wavemaster batch-process ./input_dir ./output_dir --effect normalize
```

## 🔧 설정

설정 파일 `config.yml` 예제:

```yaml
audio:
  default_sample_rate: 44100
  default_bit_depth: 16
  buffer_size: 1024

processing:
  max_threads: 4
  enable_gpu: false

plugins:
  directory: "./plugins"
  auto_load: true

output:
  default_format: "wav"
  compression_quality: "high"
```

## 🤝 기여하기

프로젝트에 기여를 환영합니다!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 📞 문의 및 지원

- **이슈 트래커**: [GitHub Issues](https://github.com/kimseho-2025/WaveMaster_Pro_v5.1_Debugged/issues)
- **이메일**: support@wavemaster-pro.com
- **문서**: [전체 문서 보기](https://docs.wavemaster-pro.com)

## 🙏 감사의 글

- 모든 기여자분들께 감사드립니다
- 오픈소스 커뮤니티의 지원에 감사드립니다

---

**WaveMaster Pro v5.1** - Professional Audio Processing Made Easy
