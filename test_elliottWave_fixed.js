const { analyzeElliottWave } = require('./elliottWave.js');

console.log('🌊 엘리어트 파동 분석 테스트 (Fixed)\n');

// 명확한 5파동 구조를 가진 데이터 생성
function generatePerfectElliottWave() {
    const data = [];

    // Wave 0-1: 상승 (70000 -> 78000, +11.4%)
    const wave1Start = 70000;
    const wave1End = 78000;
    for (let i = 0; i <= 10; i++) {
        const price = wave1Start + (wave1End - wave1Start) * (i / 10);
        data.push(Math.round(price));
    }

    // Wave 2: 조정 50% (78000 -> 74000)
    const wave2End = 74000;
    for (let i = 1; i <= 5; i++) {
        const price = wave1End - (wave1End - wave2End) * (i / 5);
        data.push(Math.round(price));
    }

    // Wave 3: 급등 1.618배 (74000 -> 86500)
    const wave3End = 86500;
    for (let i = 1; i <= 15; i++) {
        const price = wave2End + (wave3End - wave2End) * (i / 15);
        data.push(Math.round(price));
    }

    // Wave 4: 조정 38.2% (86500 -> 81500)
    const wave4End = 81500;
    for (let i = 1; i <= 5; i++) {
        const price = wave3End - (wave3End - wave4End) * (i / 5);
        data.push(Math.round(price));
    }

    // Wave 5: 마지막 상승 (81500 -> 89000)
    const wave5End = 89000;
    for (let i = 1; i <= 10; i++) {
        const price = wave4End + (wave5End - wave4End) * (i / 10);
        data.push(Math.round(price));
    }

    // 조정 시작 (89000 -> 85000)
    for (let i = 1; i <= 5; i++) {
        const price = wave5End - (wave5End - 85000) * (i / 5);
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

const testData = generatePerfectElliottWave();

console.log(`테스트 데이터: ${testData.length}개 포인트`);
console.log(`시작가: ₩${testData[0].toLocaleString()}`);
console.log(`종료가: ₩${testData[testData.length - 1].toLocaleString()}`);
console.log(`최고가: ₩${Math.max(...testData).toLocaleString()}`);
console.log(`최저가: ₩${Math.min(...testData).toLocaleString()}\n`);

// 전환점 분석
const points = findPeaksAndTroughs(testData, 0.015);
console.log(`감지된 전환점 (1.5% 민감도): ${points.length}개`);
if (points.length > 0) {
    console.log('\n전환점 목록:');
    points.forEach((p, idx) => {
        console.log(`  ${(idx + 1).toString().padStart(2)}. ${p.type.padEnd(6)} @ index ${p.index.toString().padStart(2)}: ₩${p.price.toLocaleString()}`);
    });
    console.log('');
}

// 더 낮은 민감도로도 테스트
const pointsLow = findPeaksAndTroughs(testData, 0.01);
console.log(`감지된 전환점 (1.0% 민감도): ${pointsLow.length}개\n`);

try {
    const result = analyzeElliottWave(testData);

    console.log('='.repeat(60));
    console.log('📊 엘리어트 파동 분석 결과\n');
    console.log(`파동 감지: ${result.waveDetected ? '✓ YES' : '✗ NO'}`);
    console.log(`현재 파동: ${result.currentWave}`);
    console.log(`신뢰도: ${(result.confidence * 100).toFixed(1)}%`);
    console.log(`방향: ${result.direction || 'N/A'}`);
    console.log(`메시지: ${result.message}`);

    if (result.pattern) {
        console.log('\n📈 파동 패턴 상세:');
        const p = result.pattern;
        console.log(`  Wave 0 (시작): ₩${p.wave0.price.toLocaleString().padStart(8)} @ index ${p.wave0.index.toString().padStart(2)} [${p.wave0.type}]`);
        console.log(`  Wave 1 (고점): ₩${p.wave1.price.toLocaleString().padStart(8)} @ index ${p.wave1.index.toString().padStart(2)} [${p.wave1.type}]`);
        console.log(`  Wave 2 (저점): ₩${p.wave2.price.toLocaleString().padStart(8)} @ index ${p.wave2.index.toString().padStart(2)} [${p.wave2.type}]`);
        console.log(`  Wave 3 (고점): ₩${p.wave3.price.toLocaleString().padStart(8)} @ index ${p.wave3.index.toString().padStart(2)} [${p.wave3.type}]`);
        console.log(`  Wave 4 (저점): ₩${p.wave4.price.toLocaleString().padStart(8)} @ index ${p.wave4.index.toString().padStart(2)} [${p.wave4.type}]`);
        console.log(`  Wave 5 (고점): ₩${p.wave5.price.toLocaleString().padStart(8)} @ index ${p.wave5.index.toString().padStart(2)} [${p.wave5.type}]`);

        const len1 = Math.abs(p.wave1.price - p.wave0.price);
        const len3 = Math.abs(p.wave3.price - p.wave2.price);
        const len5 = Math.abs(p.wave5.price - p.wave4.price);

        console.log('\n📏 파동 길이 분석:');
        console.log(`  Wave 1: ₩${len1.toLocaleString().padStart(8)}`);
        console.log(`  Wave 3: ₩${len3.toLocaleString().padStart(8)} (Wave 1의 ${(len3/len1).toFixed(3)}배) ${len3 > len1 && len3 > len5 ? '✓ 최장' : ''}`);
        console.log(`  Wave 5: ₩${len5.toLocaleString().padStart(8)} (Wave 1의 ${(len5/len1).toFixed(3)}배)`);

        // 되돌림 비율
        const wave2Retrace = (p.wave1.price - p.wave2.price) / len1;
        const wave4Retrace = (p.wave3.price - p.wave4.price) / len3;

        console.log('\n📐 되돌림 비율:');
        console.log(`  Wave 2: ${(wave2Retrace * 100).toFixed(1)}% (이상적: 38.2-61.8%)`);
        console.log(`  Wave 4: ${(wave4Retrace * 100).toFixed(1)}% (이상적: 38.2-50%)`);

        // 검증 규칙
        console.log('\n✅ 엘리어트 규칙 검증:');
        const rule1 = p.wave2.price >= p.wave0.price;
        const rule2 = !(len3 < len1 && len3 < len5);
        const rule3 = p.wave4.price >= p.wave1.price;

        console.log(`  Rule 1 (Wave 2 ≥ Wave 0): ${rule1 ? '✓ PASS' : '✗ FAIL'} (${p.wave2.price} ≥ ${p.wave0.price})`);
        console.log(`  Rule 2 (Wave 3 not shortest): ${rule2 ? '✓ PASS' : '✗ FAIL'}`);
        console.log(`  Rule 3 (Wave 4 ≥ Wave 1): ${rule3 ? '✓ PASS' : '✗ FAIL'} (${p.wave4.price} ≥ ${p.wave1.price})`);
    }

    if (result.targets && Object.keys(result.targets).length > 0) {
        console.log('\n🎯 목표가:');
        Object.entries(result.targets).forEach(([key, value]) => {
            console.log(`  ${key}: ₩${value.toFixed(0).toLocaleString()}`);
        });
    }

    console.log('='.repeat(60));

    if (result.waveDetected) {
        console.log('\n✅ 테스트 성공: 엘리어트 파동이 올바르게 감지되었습니다!\n');
    } else {
        console.log('\n⚠️  경고: 파동이 감지되지 않았습니다.\n');
    }

} catch (error) {
    console.error('❌ 테스트 실패:', error.message);
    console.error(error.stack);
    process.exit(1);
}
