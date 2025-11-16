/**
 * 엘리어트 파동 분석 (Elliott Wave Theory)
 *
 * 철학: "자연의 법칙 - 시장은 파동으로 움직인다"
 *
 * 구조:
 * 충격파 (Impulse): 1-2-3-4-5 (주 추세 방향)
 * 조정파 (Correction): A-B-C (반대 방향)
 *
 * 규칙:
 * 1. Wave 2는 Wave 1 시작점 아래로 내려가지 않음
 * 2. Wave 3은 1,3,5 중 가장 짧지 않음
 * 3. Wave 4는 Wave 1 고점 아래로 내려가지 않음
 *
 * 피보나치 관계:
 * - Wave 2: 0.382, 0.5, 0.618 되돌림
 * - Wave 3: 1.618, 2.618 확장
 * - Wave 4: 0.382, 0.5 되돌림
 */

function findPeaksAndTroughs(prices, sensitivity = 0.02) {
    // ZigZag 알고리즘을 사용한 고점/저점 찾기
    // 최소 변화율 이상의 가격 변동만 전환점으로 인식

    if (prices.length < 3) return [];

    const points = [];
    let lastPeak = { index: 0, price: prices[0] };
    let lastTrough = { index: 0, price: prices[0] };
    let trend = null; // 'UP' or 'DOWN'

    // 초기 추세 결정
    for (let i = 1; i < prices.length; i++) {
        const change = (prices[i] - prices[0]) / prices[0];
        if (Math.abs(change) >= sensitivity) {
            if (change > 0) {
                trend = 'UP';
                lastTrough = { index: 0, price: prices[0] };
                points.push({ index: 0, price: prices[0], type: 'TROUGH' });
            } else {
                trend = 'DOWN';
                lastPeak = { index: 0, price: prices[0] };
                points.push({ index: 0, price: prices[0], type: 'PEAK' });
            }
            break;
        }
    }

    if (!trend) {
        // 충분한 변동이 없음
        return [];
    }

    // ZigZag 포인트 찾기
    for (let i = 1; i < prices.length; i++) {
        const curr = prices[i];

        if (trend === 'UP') {
            // 상승 추세: 새로운 고점을 갱신
            if (curr > lastPeak.price) {
                lastPeak = { index: i, price: curr };
            }
            // 고점에서 충분히 하락하면 전환
            else if ((lastPeak.price - curr) / lastPeak.price >= sensitivity) {
                points.push({ index: lastPeak.index, price: lastPeak.price, type: 'PEAK' });
                lastTrough = { index: i, price: curr };
                trend = 'DOWN';
            }
        } else {
            // 하락 추세: 새로운 저점을 갱신
            if (curr < lastTrough.price) {
                lastTrough = { index: i, price: curr };
            }
            // 저점에서 충분히 상승하면 전환
            else if ((curr - lastTrough.price) / lastTrough.price >= sensitivity) {
                points.push({ index: lastTrough.index, price: lastTrough.price, type: 'TROUGH' });
                lastPeak = { index: i, price: curr };
                trend = 'UP';
            }
        }
    }

    // 마지막 포인트 추가
    if (trend === 'UP' && lastPeak.index > 0 &&
        (points.length === 0 || points[points.length - 1].index !== lastPeak.index)) {
        points.push({ index: lastPeak.index, price: lastPeak.price, type: 'PEAK' });
    } else if (trend === 'DOWN' && lastTrough.index > 0 &&
               (points.length === 0 || points[points.length - 1].index !== lastTrough.index)) {
        points.push({ index: lastTrough.index, price: lastTrough.price, type: 'TROUGH' });
    }

    return points;
}

function validateElliottWave(wave0, wave1, wave2, wave3, wave4, wave5) {
    // 엘리어트 파동 규칙 검증
    // wave0: 시작점, wave1: 파동1 끝, wave2: 파동2 끝, ...

    const rules = {
        rule1: true,  // Wave 2는 Wave 1 시작 아래로 안 감
        rule2: true,  // Wave 3은 가장 짧지 않음
        rule3: true   // Wave 4는 Wave 1 고점 아래로 안 감
    };

    // Rule 1: Wave 2가 Wave 0(시작점) 아래로 내려가면 안 됨 (상승 파동 기준)
    if (wave2.price < wave0.price) {
        rules.rule1 = false;
    }

    // Rule 2: Wave 3은 1, 3, 5 중 가장 짧으면 안 됨
    const length1 = Math.abs(wave1.price - wave0.price);  // Wave 1 길이
    const length3 = Math.abs(wave3.price - wave2.price);  // Wave 3 길이
    const length5 = Math.abs(wave5.price - wave4.price);  // Wave 5 길이

    if (length3 < length1 && length3 < length5) {
        rules.rule2 = false;
    }

    // Rule 3: Wave 4가 Wave 1 고점 아래로 내려가면 안 됨
    if (wave4.price < wave1.price) {
        rules.rule3 = false;
    }

    const isValid = rules.rule1 && rules.rule2 && rules.rule3;

    return { isValid, rules };
}

function analyzeElliottWave(prices) {
    // 입력 검증
    if (!Array.isArray(prices) || prices.length < 50) {
        throw new Error('Elliott Wave: need at least 50 data points');
    }

    // 1. 주요 전환점 찾기
    const points = findPeaksAndTroughs(prices, 0.015); // 1.5% 민감도

    // 5파동 패턴 = 6개 전환점 필요 (시작 + 5개 파동 끝)
    if (points.length < 6) {
        return {
            waveDetected: false,
            currentWave: 'UNKNOWN',
            confidence: 0,
            message: '충분한 파동 패턴을 찾을 수 없습니다'
        };
    }

    // 2. 5파동 패턴 찾기 (최근 데이터부터)
    // 상승 패턴: Trough-Peak-Trough-Peak-Trough-Peak
    let bestPattern = null;
    let bestScore = 0;

    for (let start = Math.max(0, points.length - 12); start < points.length - 5; start++) {
        // 상승 5파동 시도: 시작점은 저점이어야 함
        if (points[start].type === 'TROUGH' &&
            start + 5 < points.length &&
            points[start + 1].type === 'PEAK' &&
            points[start + 2].type === 'TROUGH' &&
            points[start + 3].type === 'PEAK' &&
            points[start + 4].type === 'TROUGH' &&
            points[start + 5].type === 'PEAK') {

            const pattern = {
                wave0: points[start],     // 시작점 (저점)
                wave1: points[start + 1], // Wave 1 끝 (고점)
                wave2: points[start + 2], // Wave 2 끝 (저점)
                wave3: points[start + 3], // Wave 3 끝 (고점)
                wave4: points[start + 4], // Wave 4 끝 (저점)
                wave5: points[start + 5], // Wave 5 끝 (고점)
                direction: 'UP'
            };

            const validation = validateElliottWave(
                pattern.wave0, pattern.wave1, pattern.wave2,
                pattern.wave3, pattern.wave4, pattern.wave5
            );

            if (validation.isValid) {
                const score = calculatePatternScore(pattern, prices);
                if (score > bestScore) {
                    bestScore = score;
                    bestPattern = pattern;
                }
            }
        }
    }

    // 3. 현재 위치 파악
    if (!bestPattern) {
        return {
            waveDetected: false,
            currentWave: 'CORRECTION',
            confidence: 0.3,
            message: '조정 국면으로 추정'
        };
    }

    const lastPrice = prices[prices.length - 1];
    const currentWave = identifyCurrentWave(bestPattern, lastPrice);

    // 4. 다음 목표가 계산 (피보나치)
    const targets = calculateWaveTargets(bestPattern, currentWave);

    return {
        waveDetected: true,
        currentWave: currentWave,
        confidence: bestScore,
        pattern: bestPattern,
        targets: targets,
        direction: bestPattern.direction,
        message: `현재 ${currentWave} 진행 중`
    };
}

function calculatePatternScore(pattern, prices) {
    // 패턴 신뢰도 점수 계산 (0-1)

    let score = 0.5; // 기본 점수

    // 1. Wave 3이 가장 길면 +0.2
    const len1 = Math.abs(pattern.wave1.price - pattern.wave0.price);
    const len3 = Math.abs(pattern.wave3.price - pattern.wave2.price);
    const len5 = Math.abs(pattern.wave5.price - pattern.wave4.price);

    if (len3 > len1 && len3 > len5) {
        score += 0.2;
    }

    // 2. 피보나치 비율 준수하면 +0.15
    const wave2Retracement = Math.abs(pattern.wave1.price - pattern.wave2.price) / len1;
    if (wave2Retracement >= 0.38 && wave2Retracement <= 0.62) {
        score += 0.15;
    }

    // 3. 최근 데이터에 가까울수록 +0.15
    const recency = pattern.wave5.index / prices.length;
    score += recency * 0.15;

    return Math.min(score, 1.0);
}

function identifyCurrentWave(pattern, currentPrice) {
    // 현재 어느 파동에 있는지 판단

    // Wave 5 완료 후 (고점 돌파 시)
    if (currentPrice < pattern.wave5.price && currentPrice > pattern.wave4.price) {
        return 'CORRECTION_A';
    }
    // Wave 5 진행 중
    else if (currentPrice >= pattern.wave4.price && currentPrice <= pattern.wave5.price) {
        return 'WAVE_5';
    }
    // Wave 4 진행 중
    else if (currentPrice >= pattern.wave3.price && currentPrice < pattern.wave4.price) {
        return 'WAVE_4';
    }
    // Wave 3 진행 중
    else if (currentPrice >= pattern.wave2.price && currentPrice <= pattern.wave3.price) {
        return 'WAVE_3';
    }
    // Wave 2 진행 중
    else if (currentPrice >= pattern.wave1.price && currentPrice < pattern.wave2.price) {
        return 'WAVE_2';
    }
    // Wave 1 진행 중
    else if (currentPrice >= pattern.wave0.price && currentPrice <= pattern.wave1.price) {
        return 'WAVE_1';
    }
    else {
        return 'UNKNOWN';
    }
}

function calculateWaveTargets(pattern, currentWave) {
    // 피보나치 기반 목표가 계산

    const targets = {};

    if (currentWave === 'WAVE_3') {
        // Wave 3 목표: Wave 1 길이의 1.618배
        const wave1Length = Math.abs(pattern.wave1.price - pattern.wave0.price);
        targets.target1 = pattern.wave2.price + (wave1Length * 1.618);
        targets.target2 = pattern.wave2.price + (wave1Length * 2.618);
    } else if (currentWave === 'WAVE_5') {
        // Wave 5 목표: Wave 1 시작점부터 Wave 3 고점의 0.618
        const totalRange = Math.abs(pattern.wave3.price - pattern.wave0.price);
        targets.target1 = pattern.wave4.price + (totalRange * 0.618);
        targets.target2 = pattern.wave4.price + (totalRange * 1.0);
    } else if (currentWave.includes('CORRECTION')) {
        // 조정파 목표: 전체 상승의 38.2%, 50%, 61.8% 되돌림
        const totalRise = Math.abs(pattern.wave5.price - pattern.wave0.price);
        targets.support1 = pattern.wave5.price - (totalRise * 0.382);
        targets.support2 = pattern.wave5.price - (totalRise * 0.5);
        targets.support3 = pattern.wave5.price - (totalRise * 0.618);
    }

    return targets;
}

// ===== 테스트 =====
function testElliottWave() {
    console.log('🌊 엘리어트 파동 분석 테스트...\n');

    // 이상적인 5파동 패턴 시뮬레이션
    const wave = [
        // Wave 1 (상승)
        ...Array(10).fill(0).map((_, i) => 70000 + i * 500),
        // Wave 2 (조정 50%)
        ...Array(5).fill(0).map((_, i) => 75000 - i * 500),
        // Wave 3 (급등 1.618배)
        ...Array(15).fill(0).map((_, i) => 72500 + i * 800),
        // Wave 4 (조정 38.2%)
        ...Array(5).fill(0).map((_, i) => 84500 - i * 400),
        // Wave 5 (상승)
        ...Array(10).fill(0).map((_, i) => 82500 + i * 400)
    ];

    try {
        const result = analyzeElliottWave(wave);

        console.log('✅ 엘리어트 파동 분석 완료!');
        console.log(`\n파동 감지: ${result.waveDetected ? 'YES' : 'NO'}`);
        console.log(`현재 파동: ${result.currentWave}`);
        console.log(`신뢰도: ${(result.confidence * 100).toFixed(1)}%`);
        console.log(`메시지: ${result.message}`);

        if (result.targets) {
            console.log(`\n목표가:`);
            Object.entries(result.targets).forEach(([key, value]) => {
                console.log(`  ${key}: ₩${value.toFixed(0).toLocaleString()}`);
            });
        }

        console.log('\n✅ 엘리어트 파동 테스트 통과!');

    } catch (error) {
        console.error('❌ 테스트 실패:', error.message);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { analyzeElliottWave, testElliottWave };
} else {
    testElliottWave();
}
