// 엘리어트 파동 최종 테스트
// 업데이트된 모듈을 직접 import하여 테스트

const fs = require('fs');
const vm = require('vm');

// elliottWave.js 파일을 읽어서 실행
const code = fs.readFileSync('./elliottWave.js', 'utf8');
const context = { module: { exports: {} }, exports: {}, console, Array, Math, Object };
vm.createContext(context);
vm.runInContext(code, context);

const { analyzeElliottWave } = context.module.exports;

console.log('🌊 엘리어트 파동 최종 테스트\n');
console.log('='.repeat(60));

// 명확한 5파동 패턴 데이터
function generateTestData() {
    const data = [];

    // Wave 1: 70000 -> 78000 (+11.4%)
    for (let i = 0; i <= 10; i++) {
        data.push(70000 + i * 800);
    }

    // Wave 2: 78000 -> 74000 (-5.1%)
    for (let i = 1; i <= 5; i++) {
        data.push(78000 - i * 800);
    }

    // Wave 3: 74000 -> 86500 (+16.9%)
    for (let i = 1; i <= 15; i++) {
        data.push(74000 + i * 833);
    }

    // Wave 4: 86500 -> 81500 (-5.8%)
    for (let i = 1; i <= 5; i++) {
        data.push(86500 - i * 1000);
    }

    // Wave 5: 81500 -> 89000 (+9.2%)
    for (let i = 1; i <= 10; i++) {
        data.push(81500 + i * 750);
    }

    // 조정 시작
    for (let i = 1; i <= 5; i++) {
        data.push(89000 - i * 800);
    }

    return data;
}

const testData = generateTestData();

console.log('📊 테스트 데이터:');
console.log(`  데이터 포인트: ${testData.length}개`);
console.log(`  시작가: ₩${testData[0].toLocaleString()}`);
console.log(`  종료가: ₩${testData[testData.length - 1].toLocaleString()}`);
console.log(`  최고가: ₩${Math.max(...testData).toLocaleString()}`);
console.log(`  최저가: ₩${Math.min(...testData).toLocaleString()}\n`);

try {
    const result = analyzeElliottWave(testData);

    console.log('='.repeat(60));
    console.log('📈 분석 결과\n');
    console.log(`파동 감지: ${result.waveDetected ? '✓ YES' : '✗ NO'}`);
    console.log(`현재 파동: ${result.currentWave}`);
    console.log(`신뢰도: ${(result.confidence * 100).toFixed(1)}%`);
    console.log(`방향: ${result.direction || 'N/A'}`);
    console.log(`메시지: ${result.message}\n`);

    if (result.waveDetected && result.pattern) {
        const p = result.pattern;

        console.log('파동 구조:');
        console.log(`  0 → 1: ₩${p.wave0.price.toLocaleString()} → ₩${p.wave1.price.toLocaleString()} (${p.wave0.type} → ${p.wave1.type})`);
        console.log(`  1 → 2: ₩${p.wave1.price.toLocaleString()} → ₩${p.wave2.price.toLocaleString()} (${p.wave1.type} → ${p.wave2.type})`);
        console.log(`  2 → 3: ₩${p.wave2.price.toLocaleString()} → ₩${p.wave3.price.toLocaleString()} (${p.wave2.type} → ${p.wave3.type})`);
        console.log(`  3 → 4: ₩${p.wave3.price.toLocaleString()} → ₩${p.wave4.price.toLocaleString()} (${p.wave3.type} → ${p.wave4.type})`);
        console.log(`  4 → 5: ₩${p.wave4.price.toLocaleString()} → ₩${p.wave5.price.toLocaleString()} (${p.wave4.type} → ${p.wave5.type})\n`);

        const len1 = Math.abs(p.wave1.price - p.wave0.price);
        const len3 = Math.abs(p.wave3.price - p.wave2.price);
        const len5 = Math.abs(p.wave5.price - p.wave4.price);

        console.log('파동 길이:');
        console.log(`  Wave 1: ₩${len1.toLocaleString()}`);
        console.log(`  Wave 3: ₩${len3.toLocaleString()} (${(len3/len1).toFixed(2)}x)`);
        console.log(`  Wave 5: ₩${len5.toLocaleString()} (${(len5/len1).toFixed(2)}x)\n`);

        // 엘리어트 규칙 검증
        const rule1Pass = p.wave2.price >= p.wave0.price;
        const rule2Pass = !(len3 < len1 && len3 < len5);
        const rule3Pass = p.wave4.price >= p.wave1.price;

        console.log('규칙 검증:');
        console.log(`  Rule 1: ${rule1Pass ? '✓' : '✗'} Wave 2 (₩${p.wave2.price.toLocaleString()}) ${rule1Pass ? '≥' : '<'} Wave 0 (₩${p.wave0.price.toLocaleString()})`);
        console.log(`  Rule 2: ${rule2Pass ? '✓' : '✗'} Wave 3 is ${rule2Pass ? 'NOT' : ''} shortest`);
        console.log(`  Rule 3: ${rule3Pass ? '✓' : '✗'} Wave 4 (₩${p.wave4.price.toLocaleString()}) ${rule3Pass ? '≥' : '<'} Wave 1 (₩${p.wave1.price.toLocaleString()})\n`);

        if (result.targets && Object.keys(result.targets).length > 0) {
            console.log('목표가:');
            Object.entries(result.targets).forEach(([key, value]) => {
                console.log(`  ${key}: ₩${value.toFixed(0).toLocaleString()}`);
            });
            console.log('');
        }

        console.log('='.repeat(60));
        if (rule1Pass && rule2Pass && rule3Pass) {
            console.log('✅ 성공: 완벽한 엘리어트 파동 감지!\n');
        } else {
            console.log('⚠️  경고: 파동이 감지되었으나 일부 규칙 위반\n');
        }
    } else {
        console.log('='.repeat(60));
        console.log('❌ 파동 감지 실패\n');
    }

} catch (error) {
    console.error('\n❌ 오류 발생:', error.message);
    console.error(error.stack);
    process.exit(1);
}
