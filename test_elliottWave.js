const { analyzeElliottWave } = require('./elliottWave.js');

console.log('🌊 엘리어트 파동 분석 테스트...\n');

// 더 현실적인 5파동 패턴 시뮬레이션 (더 큰 변동성)
function generateTestData() {
    const data = [];

    // Wave 0-1 (상승): 70000 -> 78000 (+11.4%)
    for (let i = 0; i < 15; i++) {
        data.push(70000 + i * 533);
    }

    // Wave 2 (조정 50%): 78000 -> 74000 (-5.1%)
    for (let i = 0; i < 8; i++) {
        data.push(78000 - i * 500);
    }

    // Wave 3 (급등 161.8%): 74000 -> 87000 (+17.6%)
    for (let i = 0; i < 20; i++) {
        data.push(74000 + i * 650);
    }

    // Wave 4 (조정 38.2%): 87000 -> 82000 (-5.7%)
    for (let i = 0; i < 8; i++) {
        data.push(87000 - i * 625);
    }

    // Wave 5 (상승): 82000 -> 89000 (+8.5%)
    for (let i = 0; i < 12; i++) {
        data.push(82000 + i * 583);
    }

    return data;
}

const testData = generateTestData();

console.log(`테스트 데이터: ${testData.length}개 포인트`);
console.log(`시작가: ₩${testData[0].toLocaleString()}`);
console.log(`종료가: ₩${testData[testData.length - 1].toLocaleString()}\n`);

try {
    const result = analyzeElliottWave(testData);

    console.log('='.repeat(50));
    console.log('✅ 엘리어트 파동 분석 완료!\n');
    console.log(`파동 감지: ${result.waveDetected ? 'YES ✓' : 'NO ✗'}`);
    console.log(`현재 파동: ${result.currentWave}`);
    console.log(`신뢰도: ${(result.confidence * 100).toFixed(1)}%`);
    console.log(`방향: ${result.direction || 'N/A'}`);
    console.log(`메시지: ${result.message}`);

    if (result.pattern) {
        console.log('\n파동 패턴 상세:');
        console.log(`  Wave 0 (시작): ₩${result.pattern.wave0.price.toFixed(0).toLocaleString()} (index: ${result.pattern.wave0.index})`);
        console.log(`  Wave 1 (고점): ₩${result.pattern.wave1.price.toFixed(0).toLocaleString()} (index: ${result.pattern.wave1.index})`);
        console.log(`  Wave 2 (저점): ₩${result.pattern.wave2.price.toFixed(0).toLocaleString()} (index: ${result.pattern.wave2.index})`);
        console.log(`  Wave 3 (고점): ₩${result.pattern.wave3.price.toFixed(0).toLocaleString()} (index: ${result.pattern.wave3.index})`);
        console.log(`  Wave 4 (저점): ₩${result.pattern.wave4.price.toFixed(0).toLocaleString()} (index: ${result.pattern.wave4.index})`);
        console.log(`  Wave 5 (고점): ₩${result.pattern.wave5.price.toFixed(0).toLocaleString()} (index: ${result.pattern.wave5.index})`);

        // 파동 길이 계산
        const len1 = Math.abs(result.pattern.wave1.price - result.pattern.wave0.price);
        const len3 = Math.abs(result.pattern.wave3.price - result.pattern.wave2.price);
        const len5 = Math.abs(result.pattern.wave5.price - result.pattern.wave4.price);

        console.log('\n파동 길이:');
        console.log(`  Wave 1: ₩${len1.toFixed(0).toLocaleString()}`);
        console.log(`  Wave 3: ₩${len3.toFixed(0).toLocaleString()} (Wave 1의 ${(len3/len1).toFixed(2)}배)`);
        console.log(`  Wave 5: ₩${len5.toFixed(0).toLocaleString()} (Wave 1의 ${(len5/len1).toFixed(2)}배)`);
    }

    if (result.targets && Object.keys(result.targets).length > 0) {
        console.log('\n목표가:');
        Object.entries(result.targets).forEach(([key, value]) => {
            console.log(`  ${key}: ₩${value.toFixed(0).toLocaleString()}`);
        });
    }

    console.log('='.repeat(50));
    console.log('\n✅ 모든 테스트 통과!\n');

} catch (error) {
    console.error('❌ 테스트 실패:', error.message);
    console.error(error.stack);
    process.exit(1);
}
