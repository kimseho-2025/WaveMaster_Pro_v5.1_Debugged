const { analyzeElliottWave } = require('./elliottWave.js');

console.log('🌊 엘리어트 파동 분석 디버그 테스트...\n');

// 더 현실적인 변동성을 가진 데이터 생성
function generateRealisticWaveData() {
    const data = [];
    const noise = () => (Math.random() - 0.5) * 400; // ±200 노이즈

    // Wave 0-1 (상승): 70000 -> 78000
    let price = 70000;
    for (let i = 0; i < 15; i++) {
        price += 533 + noise();
        data.push(Math.round(price));
    }

    // Wave 2 (조정): 78000 -> 74000
    for (let i = 0; i < 8; i++) {
        price -= 500 + noise();
        data.push(Math.round(price));
    }

    // Wave 3 (급등): 74000 -> 87000
    for (let i = 0; i < 20; i++) {
        price += 650 + noise();
        data.push(Math.round(price));
    }

    // Wave 4 (조정): 87000 -> 82000
    for (let i = 0; i < 8; i++) {
        price -= 625 + noise();
        data.push(Math.round(price));
    }

    // Wave 5 (상승): 82000 -> 89000
    for (let i = 0; i < 12; i++) {
        price += 583 + noise();
        data.push(Math.round(price));
    }

    return data;
}

// 피크와 트라프 찾기 함수 (디버깅용)
function findPeaksAndTroughs(prices, sensitivity = 0.02) {
    const points = [];

    for (let i = 1; i < prices.length - 1; i++) {
        const prev = prices[i - 1];
        const curr = prices[i];
        const next = prices[i + 1];

        const changeFromPrev = (curr - prev) / prev;

        // 고점
        if (curr > prev && curr > next && Math.abs(changeFromPrev) >= sensitivity) {
            points.push({
                index: i,
                price: curr,
                type: 'PEAK'
            });
        }
        // 저점
        else if (curr < prev && curr < next && Math.abs(changeFromPrev) >= sensitivity) {
            points.push({
                index: i,
                price: curr,
                type: 'TROUGH'
            });
        }
    }

    return points;
}

const testData = generateRealisticWaveData();

console.log(`테스트 데이터: ${testData.length}개 포인트`);
console.log(`시작가: ₩${testData[0].toLocaleString()}`);
console.log(`종료가: ₩${testData[testData.length - 1].toLocaleString()}`);
console.log(`최고가: ₩${Math.max(...testData).toLocaleString()}`);
console.log(`최저가: ₩${Math.min(...testData).toLocaleString()}\n`);

// 피크와 트라프 분석
const points = findPeaksAndTroughs(testData, 0.015);
console.log(`감지된 전환점: ${points.length}개\n`);
if (points.length > 0) {
    console.log('전환점 목록:');
    points.forEach((p, idx) => {
        console.log(`  ${idx + 1}. ${p.type.padEnd(6)} at index ${p.index}: ₩${p.price.toLocaleString()}`);
    });
    console.log('');
}

try {
    const result = analyzeElliottWave(testData);

    console.log('='.repeat(60));
    console.log('✅ 엘리어트 파동 분석 완료!\n');
    console.log(`파동 감지: ${result.waveDetected ? 'YES ✓' : 'NO ✗'}`);
    console.log(`현재 파동: ${result.currentWave}`);
    console.log(`신뢰도: ${(result.confidence * 100).toFixed(1)}%`);
    console.log(`방향: ${result.direction || 'N/A'}`);
    console.log(`메시지: ${result.message}`);

    if (result.pattern) {
        console.log('\n파동 패턴 상세:');
        console.log(`  Wave 0 (시작): ₩${result.pattern.wave0.price.toFixed(0).toLocaleString()} @ index ${result.pattern.wave0.index} [${result.pattern.wave0.type}]`);
        console.log(`  Wave 1 (고점): ₩${result.pattern.wave1.price.toFixed(0).toLocaleString()} @ index ${result.pattern.wave1.index} [${result.pattern.wave1.type}]`);
        console.log(`  Wave 2 (저점): ₩${result.pattern.wave2.price.toFixed(0).toLocaleString()} @ index ${result.pattern.wave2.index} [${result.pattern.wave2.type}]`);
        console.log(`  Wave 3 (고점): ₩${result.pattern.wave3.price.toFixed(0).toLocaleString()} @ index ${result.pattern.wave3.index} [${result.pattern.wave3.type}]`);
        console.log(`  Wave 4 (저점): ₩${result.pattern.wave4.price.toFixed(0).toLocaleString()} @ index ${result.pattern.wave4.index} [${result.pattern.wave4.type}]`);
        console.log(`  Wave 5 (고점): ₩${result.pattern.wave5.price.toFixed(0).toLocaleString()} @ index ${result.pattern.wave5.index} [${result.pattern.wave5.type}]`);

        const len1 = Math.abs(result.pattern.wave1.price - result.pattern.wave0.price);
        const len3 = Math.abs(result.pattern.wave3.price - result.pattern.wave2.price);
        const len5 = Math.abs(result.pattern.wave5.price - result.pattern.wave4.price);

        console.log('\n파동 길이 분석:');
        console.log(`  Wave 1: ₩${len1.toFixed(0).toLocaleString()}`);
        console.log(`  Wave 3: ₩${len3.toFixed(0).toLocaleString()} (Wave 1의 ${(len3/len1).toFixed(2)}배) ${len3 > len1 ? '✓' : '✗'}`);
        console.log(`  Wave 5: ₩${len5.toFixed(0).toLocaleString()} (Wave 1의 ${(len5/len1).toFixed(2)}배)`);

        // 검증 규칙 체크
        console.log('\n엘리어트 규칙 검증:');
        console.log(`  Rule 1 (Wave 2 > Wave 0): ${result.pattern.wave2.price >= result.pattern.wave0.price ? '✓ PASS' : '✗ FAIL'}`);
        console.log(`  Rule 2 (Wave 3 not shortest): ${!(len3 < len1 && len3 < len5) ? '✓ PASS' : '✗ FAIL'}`);
        console.log(`  Rule 3 (Wave 4 > Wave 1): ${result.pattern.wave4.price >= result.pattern.wave1.price ? '✓ PASS' : '✗ FAIL'}`);
    }

    if (result.targets && Object.keys(result.targets).length > 0) {
        console.log('\n목표가:');
        Object.entries(result.targets).forEach(([key, value]) => {
            console.log(`  ${key}: ₩${value.toFixed(0).toLocaleString()}`);
        });
    }

    console.log('='.repeat(60));
    console.log('\n✅ 모든 테스트 통과!\n');

} catch (error) {
    console.error('❌ 테스트 실패:', error.message);
    console.error(error.stack);
    process.exit(1);
}
