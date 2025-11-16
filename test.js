/**
 * 세금/수수료 계산 테스트 스위트
 */

const { calculateKoreaFees, calculateUSFees } = require('./taxCalculator.js');

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`✓ ${message}`);
        passedTests++;
    } else {
        console.error(`✗ ${message}`);
        failedTests++;
    }
}

function assertThrows(fn, message) {
    try {
        fn();
        console.error(`✗ ${message} (should have thrown error)`);
        failedTests++;
    } catch (e) {
        console.log(`✓ ${message}`);
        passedTests++;
    }
}

console.log('🧪 투자 세금 계산기 테스트 시작...\n');

// ===== 한국 주식 테스트 =====
console.log('📊 한국 주식 (KOSPI) 테스트');
console.log('─'.repeat(60));

const krTest1 = calculateKoreaFees(10000000, 80000, 100000, 124, false);

assert(krTest1.market === 'KOSPI', 'Market should be KOSPI');
assert(krTest1.investment === 10000000, 'Investment amount should be 10,000,000');
assert(krTest1.shares === 124, 'Shares should be 124');
assert(krTest1.entry.value === 9920000, 'Buy value should be 9,920,000');
assert(krTest1.exit.value === 12400000, 'Sell value should be 12,400,000');
assert(krTest1.summary.grossProfit === 2480000, 'Gross profit should be 2,480,000');
assert(krTest1.summary.netProfit > 0, 'Net profit should be positive');
assert(krTest1.summary.netProfit < krTest1.summary.grossProfit, 'Net profit should be less than gross profit');
assert(krTest1.exit.transactionTax > 0, 'Transaction tax should be calculated');
assert(krTest1.exit.ruralTax > 0, 'Rural tax should be calculated');

console.log('\n📊 한국 주식 (KOSDAQ) 테스트');
console.log('─'.repeat(60));

const krTest2 = calculateKoreaFees(5000000, 50000, 60000, 99, true);

assert(krTest2.market === 'KOSDAQ', 'Market should be KOSDAQ');
assert(krTest2.investment === 5000000, 'Investment amount should be 5,000,000');
assert(krTest2.shares === 99, 'Shares should be 99');
assert(krTest2.entry.value === 4950000, 'Buy value should be 4,950,000');
assert(krTest2.exit.value === 5940000, 'Sell value should be 5,940,000');
assert(krTest2.summary.grossProfit === 990000, 'Gross profit should be 990,000');
// KOSDAQ has lower transaction tax
assert(krTest2.exit.transactionTax < krTest1.exit.transactionTax, 'KOSDAQ tax should be lower than KOSPI');

console.log('\n📊 미국 주식 테스트 (기본)');
console.log('─'.repeat(60));

const usTest1 = calculateUSFees(10000000, 150, 180, 50, 1350, 0);

assert(usTest1.market === 'US', 'Market should be US');
assert(usTest1.investment.krw === 10000000, 'Investment KRW should be 10,000,000');
assert(usTest1.exchangeRate === 1350, 'Exchange rate should be 1,350');
assert(usTest1.shares === 50, 'Shares should be 50');
assert(Math.round(usTest1.entry.valueKRW) === 10125000, 'Entry value should be 10,125,000 KRW');
assert(Math.round(usTest1.exit.valueKRW) === 12150000, 'Exit value should be 12,150,000 KRW');
assert(usTest1.summary.grossProfit > 0, 'Gross profit should be positive');
assert(usTest1.exit.secFee > 0, 'SEC fee should be calculated');
assert(usTest1.exit.tafFee >= 0, 'TAF fee should be calculated');

console.log('\n📊 미국 주식 테스트 (양도소득세)');
console.log('─'.repeat(60));

// 250만원 초과 수익 테스트
const usTest2 = calculateUSFees(10000000, 100, 150, 100, 1300, 0);

assert(usTest2.summary.grossProfit > 2500000, 'Profit should exceed tax-free limit');
assert(usTest2.tax.capitalGainsTax > 0, 'Capital gains tax should be applied');
assert(usTest2.tax.taxFreeUsed === 2500000, 'Should use full 2.5M tax-free amount');

console.log('\n📊 미국 주식 테스트 (배당소득세)');
console.log('─'.repeat(60));

const usTest3 = calculateUSFees(10000000, 150, 180, 50, 1350, 100);

assert(usTest3.tax.dividendTax > 0, 'Dividend tax should be calculated');
assert(usTest3.summary.totalTax > usTest1.summary.totalTax, 'Total tax should be higher with dividends');

console.log('\n📊 입력 검증 테스트');
console.log('─'.repeat(60));

assertThrows(() => calculateKoreaFees(-1000, 100, 120, 10), 'Should reject negative investment');
assertThrows(() => calculateKoreaFees(1000, -100, 120, 10), 'Should reject negative entry price');
assertThrows(() => calculateKoreaFees(1000, 100, -120, 10), 'Should reject negative exit price');
assertThrows(() => calculateKoreaFees(1000, 100, 120, -10), 'Should reject negative shares');
assertThrows(() => calculateKoreaFees(0, 100, 120, 10), 'Should reject zero investment');

assertThrows(() => calculateUSFees(-1000, 100, 120, 10, 1300), 'Should reject negative investment (US)');
assertThrows(() => calculateUSFees(1000, -100, 120, 10, 1300), 'Should reject negative entry price (US)');
assertThrows(() => calculateUSFees(1000, 100, -120, 10, 1300), 'Should reject negative exit price (US)');
assertThrows(() => calculateUSFees(1000, 100, 120, -10, 1300), 'Should reject negative shares (US)');

console.log('\n📊 경계값 테스트');
console.log('─'.repeat(60));

// 250만원 정확히
const usBoundary1 = calculateUSFees(5000000, 100, 119.23, 40, 1300, 0);
assert(usBoundary1.tax.capitalGainsTax >= 0, 'Tax should be calculated correctly at boundary');

// 아주 작은 거래
const krSmall = calculateKoreaFees(100000, 10000, 11000, 10, false);
assert(krSmall.summary.netProfit !== undefined, 'Should handle small transactions');
assert(krSmall.entry.total >= 0, 'Buy fees should be non-negative');

// 큰 거래
const krLarge = calculateKoreaFees(100000000, 500000, 600000, 200, false);
assert(krLarge.summary.totalFees > 0, 'Should handle large transactions');
assert(krLarge.summary.netProfit > 0, 'Large profitable trade should yield profit');

console.log('\n📊 수수료율 검증 테스트');
console.log('─'.repeat(60));

const feeCheck = calculateKoreaFees(10000000, 100000, 100000, 100, false);
assert(feeCheck.summary.grossProfit === 0, 'Same price should yield zero gross profit');
assert(feeCheck.summary.netProfit < 0, 'Fees should result in negative net profit');
assert(feeCheck.summary.feeRate < 1, 'Fee rate should be less than 1%');

console.log('\n' + '='.repeat(60));
console.log(`✅ 통과: ${passedTests}개`);
console.log(`❌ 실패: ${failedTests}개`);
console.log('='.repeat(60));

if (failedTests === 0) {
    console.log('\n🎉 모든 테스트 통과!');
    process.exit(0);
} else {
    console.log('\n⚠️  일부 테스트 실패');
    process.exit(1);
}
