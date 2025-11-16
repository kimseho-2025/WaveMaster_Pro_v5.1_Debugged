// ZigZag 알고리즘 디버깅

function findPeaksAndTroughs(prices, sensitivity = 0.02) {
    console.log(`\n🔍 ZigZag 디버깅 (민감도: ${sensitivity * 100}%)\n`);

    if (prices.length < 3) return [];

    const points = [];
    let lastPeak = { index: 0, price: prices[0] };
    let lastTrough = { index: 0, price: prices[0] };
    let trend = null;

    // 초기 추세 결정
    for (let i = 1; i < prices.length; i++) {
        const change = (prices[i] - prices[0]) / prices[0];
        if (Math.abs(change) >= sensitivity) {
            if (change > 0) {
                trend = 'UP';
                lastTrough = { index: 0, price: prices[0] };
                points.push({ index: 0, price: prices[0], type: 'TROUGH' });
                console.log(`초기 추세: UP, 시작점: index ${0}, price ₩${prices[0].toLocaleString()}`);
            } else {
                trend = 'DOWN';
                lastPeak = { index: 0, price: prices[0] };
                points.push({ index: 0, price: prices[0], type: 'PEAK' });
                console.log(`초기 추세: DOWN, 시작점: index ${0}, price ₩${prices[0].toLocaleString()}`);
            }
            break;
        }
    }

    if (!trend) {
        console.log(`❌ 충분한 변동이 없음 (첫 ${Math.min(10, prices.length)} 포인트)`);
        return [];
    }

    // ZigZag 포인트 찾기
    for (let i = 1; i < prices.length; i++) {
        const curr = prices[i];

        if (trend === 'UP') {
            if (curr > lastPeak.price) {
                lastPeak = { index: i, price: curr };
            }
            else if ((lastPeak.price - curr) / lastPeak.price >= sensitivity) {
                console.log(`PEAK 감지: index ${lastPeak.index}, price ₩${lastPeak.price.toLocaleString()}`);
                points.push({ index: lastPeak.index, price: lastPeak.price, type: 'PEAK' });
                lastTrough = { index: i, price: curr };
                trend = 'DOWN';
            }
        } else {
            if (curr < lastTrough.price) {
                lastTrough = { index: i, price: curr };
            }
            else if ((curr - lastTrough.price) / lastTrough.price >= sensitivity) {
                console.log(`TROUGH 감지: index ${lastTrough.index}, price ₩${lastTrough.price.toLocaleString()}`);
                points.push({ index: lastTrough.index, price: lastTrough.price, type: 'TROUGH' });
                lastPeak = { index: i, price: curr };
                trend = 'UP';
            }
        }
    }

    // 마지막 포인트
    if (trend === 'UP' && lastPeak.index > 0 &&
        (points.length === 0 || points[points.length - 1].index !== lastPeak.index)) {
        console.log(`마지막 PEAK: index ${lastPeak.index}, price ₩${lastPeak.price.toLocaleString()}`);
        points.push({ index: lastPeak.index, price: lastPeak.price, type: 'PEAK' });
    } else if (trend === 'DOWN' && lastTrough.index > 0 &&
               (points.length === 0 || points[points.length - 1].index !== lastTrough.index)) {
        console.log(`마지막 TROUGH: index ${lastTrough.index}, price ₩${lastTrough.price.toLocaleString()}`);
        points.push({ index: lastTrough.index, price: lastTrough.price, type: 'TROUGH' });
    }

    console.log(`\n총 ${points.length}개 전환점 감지\n`);
    return points;
}

// 테스트 데이터 생성
function generateTestData() {
    const data = [];

    // Wave 1: 70000 -> 78000
    for (let i = 0; i <= 10; i++) {
        data.push(70000 + i * 800);
    }

    // Wave 2: 78000 -> 74000
    for (let i = 1; i <= 5; i++) {
        data.push(78000 - i * 800);
    }

    // Wave 3: 74000 -> 86500
    for (let i = 1; i <= 15; i++) {
        data.push(74000 + i * 833);
    }

    // Wave 4: 86500 -> 81500
    for (let i = 1; i <= 5; i++) {
        data.push(86500 - i * 1000);
    }

    // Wave 5: 81500 -> 89000
    for (let i = 1; i <= 10; i++) {
        data.push(81500 + i * 750);
    }

    // 조정
    for (let i = 1; i <= 5; i++) {
        data.push(89000 - i * 800);
    }

    return data;
}

const testData = generateTestData();

console.log('🌊 ZigZag 디버그 테스트');
console.log('='.repeat(60));
console.log(`데이터 포인트: ${testData.length}개`);
console.log(`범위: ₩${Math.min(...testData).toLocaleString()} ~ ₩${Math.max(...testData).toLocaleString()}`);
console.log(`총 변화: ${(((Math.max(...testData) - Math.min(...testData)) / Math.min(...testData)) * 100).toFixed(2)}%`);

// 다양한 민감도로 테스트
[0.015, 0.02, 0.03, 0.05].forEach(sensitivity => {
    const points = findPeaksAndTroughs(testData, sensitivity);
});
