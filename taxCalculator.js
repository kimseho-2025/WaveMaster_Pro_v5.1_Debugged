/**
 * 세금 및 수수료 계산 시스템
 *
 * 목적: 실제 투자 비용을 정확히 계산하여 순수익 산출
 *
 * 시장별 차이:
 * - 한국: 거래세, 수수료, 농특세
 * - 미국: 수수료, SEC Fee, TAF, 양도소득세
 */

// ===== 한국 주식 세금/수수료 =====
const KR_FEES = {
    // 매수 시
    buyCommission: 0.00015,      // 0.015% (증권사 수수료)
    buyOtherFee: 0.0000007,      // 유관기관 수수료

    // 매도 시
    sellCommission: 0.00015,     // 0.015% (증권사 수수료)
    transactionTax: 0.0023,      // 0.23% (증권거래세)
    ruralTax: 0.00023 * 0.15,    // 거래세의 15% (농어촌특별세)
    sellOtherFee: 0.0000007,     // 유관기관 수수료

    // KOSDAQ는 거래세 면제 (2023년 이후)
    kosdaqTransactionTax: 0.0015 // 0.15%
};

function calculateKoreaFees(investmentAmount, entryPrice, exitPrice, shares, isKosdaq = false) {
    // 입력 검증
    if (investmentAmount <= 0 || entryPrice <= 0 || exitPrice <= 0 || shares <= 0) {
        throw new Error('Invalid input: all values must be positive');
    }

    // 1. 매수 비용
    const buyValue = entryPrice * shares;
    const buyCommission = Math.floor(buyValue * KR_FEES.buyCommission);
    const buyOther = Math.floor(buyValue * KR_FEES.buyOtherFee);
    const totalBuyCost = buyCommission + buyOther;

    // 2. 매도 비용
    const sellValue = exitPrice * shares;
    const sellCommission = Math.floor(sellValue * KR_FEES.sellCommission);

    // 거래세 (KOSDAQ 여부에 따라)
    const taxRate = isKosdaq ? KR_FEES.kosdaqTransactionTax : KR_FEES.transactionTax;
    const transactionTax = Math.floor(sellValue * taxRate);

    // 농특세 (거래세의 15%)
    const ruralTax = Math.floor(transactionTax * 0.15);

    const sellOther = Math.floor(sellValue * KR_FEES.sellOtherFee);
    const totalSellCost = sellCommission + transactionTax + ruralTax + sellOther;

    // 3. 총 비용 및 순수익
    const totalFees = totalBuyCost + totalSellCost;
    const grossProfit = sellValue - buyValue;
    const netProfit = grossProfit - totalFees;
    const returnRate = (netProfit / investmentAmount) * 100;

    return {
        market: isKosdaq ? 'KOSDAQ' : 'KOSPI',
        investment: investmentAmount,
        shares: shares,
        entry: {
            price: entryPrice,
            value: buyValue,
            commission: buyCommission,
            otherFees: buyOther,
            total: totalBuyCost
        },
        exit: {
            price: exitPrice,
            value: sellValue,
            commission: sellCommission,
            transactionTax: transactionTax,
            ruralTax: ruralTax,
            otherFees: sellOther,
            total: totalSellCost
        },
        summary: {
            totalFees: totalFees,
            grossProfit: grossProfit,
            netProfit: netProfit,
            returnRate: returnRate,
            feeRate: (totalFees / buyValue) * 100
        }
    };
}

// ===== 미국 주식 세금/수수료 =====
const US_FEES = {
    // 매수/매도 수수료 (증권사별 차이 있음, 평균)
    commission: 0.00007,         // 0.007%

    // SEC Fee (매도만)
    secFee: 0.0000278,          // $27.80 per $1,000,000

    // TAF Fee (매도만, FINRA)
    tafFee: 0.00000166,         // $0.166 per $1,000

    // 양도소득세 (250만원 초과 시 22%)
    capitalGainsTax: 0.22,
    taxFreeLimit: 2500000,      // 250만원

    // 배당소득세
    dividendTax: 0.15           // 15%
};

function calculateUSFees(investmentKRW, entryPriceUSD, exitPriceUSD, sharesUS, exchangeRate, dividendUSD = 0) {
    // 입력 검증
    if (investmentKRW <= 0 || entryPriceUSD <= 0 || exitPriceUSD <= 0 || sharesUS <= 0) {
        throw new Error('Invalid input: all values must be positive');
    }

    // USD → KRW 환산
    const entryPriceKRW = entryPriceUSD * exchangeRate;
    const exitPriceKRW = exitPriceUSD * exchangeRate;

    // 1. 매수 비용
    const buyValueUSD = entryPriceUSD * sharesUS;
    const buyValueKRW = buyValueUSD * exchangeRate;
    const buyCommissionUSD = buyValueUSD * US_FEES.commission;
    const buyCommissionKRW = Math.floor(buyCommissionUSD * exchangeRate);

    // 2. 매도 비용
    const sellValueUSD = exitPriceUSD * sharesUS;
    const sellValueKRW = sellValueUSD * exchangeRate;
    const sellCommissionUSD = sellValueUSD * US_FEES.commission;
    const sellCommissionKRW = Math.floor(sellCommissionUSD * exchangeRate);

    // SEC Fee (매도만)
    const secFeeUSD = sellValueUSD * US_FEES.secFee;
    const secFeeKRW = Math.floor(secFeeUSD * exchangeRate);

    // TAF Fee (매도만)
    const tafFeeUSD = sellValueUSD * US_FEES.tafFee;
    const tafFeeKRW = Math.floor(tafFeeUSD * exchangeRate);

    // 3. 양도소득세 계산
    const grossProfitKRW = sellValueKRW - buyValueKRW;
    let capitalGainsTaxKRW = 0;

    if (grossProfitKRW > US_FEES.taxFreeLimit) {
        const taxableAmount = grossProfitKRW - US_FEES.taxFreeLimit;
        capitalGainsTaxKRW = Math.floor(taxableAmount * US_FEES.capitalGainsTax);
    }

    // 4. 배당소득세 (있다면)
    let dividendTaxKRW = 0;
    if (dividendUSD > 0) {
        const dividendKRW = dividendUSD * exchangeRate;
        dividendTaxKRW = Math.floor(dividendKRW * US_FEES.dividendTax);
    }

    // 5. 총 비용 및 순수익
    const totalFeesKRW = buyCommissionKRW + sellCommissionKRW + secFeeKRW + tafFeeKRW;
    const totalTaxKRW = capitalGainsTaxKRW + dividendTaxKRW;
    const netProfitKRW = grossProfitKRW - totalFeesKRW - totalTaxKRW;
    const returnRate = (netProfitKRW / investmentKRW) * 100;

    return {
        market: 'US',
        exchangeRate: exchangeRate,
        investment: {
            krw: investmentKRW,
            usd: investmentKRW / exchangeRate
        },
        shares: sharesUS,
        entry: {
            priceUSD: entryPriceUSD,
            priceKRW: entryPriceKRW,
            valueKRW: buyValueKRW,
            commission: buyCommissionKRW
        },
        exit: {
            priceUSD: exitPriceUSD,
            priceKRW: exitPriceKRW,
            valueKRW: sellValueKRW,
            commission: sellCommissionKRW,
            secFee: secFeeKRW,
            tafFee: tafFeeKRW
        },
        tax: {
            capitalGainsTax: capitalGainsTaxKRW,
            taxFreeUsed: Math.min(grossProfitKRW, US_FEES.taxFreeLimit),
            dividendTax: dividendTaxKRW,
            total: totalTaxKRW
        },
        summary: {
            totalFees: totalFeesKRW,
            totalTax: totalTaxKRW,
            grossProfit: grossProfitKRW,
            netProfit: netProfitKRW,
            returnRate: returnRate,
            effectiveCostRate: ((totalFeesKRW + totalTaxKRW) / buyValueKRW) * 100
        }
    };
}

// ===== 테스트 =====
function testFeeCalculations() {
    console.log('💰 세금/수수료 계산 테스트...\n');

    // 한국 주식 테스트
    console.log('🇰🇷 한국 주식 (KOSPI)');
    console.log('─'.repeat(50));

    const krResult = calculateKoreaFees(
        10000000,  // 투자금: 1천만원
        80000,     // 진입가: 8만원
        100000,    // 현재가: 10만원
        124        // 주식수: 124주
    );

    console.log(`투자금: ₩${krResult.investment.toLocaleString()}`);
    console.log(`매수: ${krResult.shares}주 × ₩${krResult.entry.price.toLocaleString()}`);
    console.log(`  수수료: ₩${krResult.entry.total.toLocaleString()}`);
    console.log(`\n매도: ${krResult.shares}주 × ₩${krResult.exit.price.toLocaleString()}`);
    console.log(`  수수료: ₩${krResult.exit.commission.toLocaleString()}`);
    console.log(`  거래세: ₩${krResult.exit.transactionTax.toLocaleString()}`);
    console.log(`  농특세: ₩${krResult.exit.ruralTax.toLocaleString()}`);
    console.log(`  합계: ₩${krResult.exit.total.toLocaleString()}`);
    console.log(`\n총 비용: ₩${krResult.summary.totalFees.toLocaleString()}`);
    console.log(`순수익: ₩${krResult.summary.netProfit.toLocaleString()}`);
    console.log(`수익률: ${krResult.summary.returnRate.toFixed(2)}%`);

    // 미국 주식 테스트
    console.log('\n🇺🇸 미국 주식 (NYSE)');
    console.log('─'.repeat(50));

    const usResult = calculateUSFees(
        10000000,  // 투자금: 1천만원
        150,       // 진입가: $150
        180,       // 현재가: $180
        50,        // 주식수: 50주
        1350       // 환율: 1,350원
    );

    console.log(`투자금: ₩${usResult.investment.krw.toLocaleString()} ($${usResult.investment.usd.toFixed(2)})`);
    console.log(`환율: ₩${usResult.exchangeRate.toLocaleString()}`);
    console.log(`\n매수: ${usResult.shares}주 × $${usResult.entry.priceUSD}`);
    console.log(`  (₩${usResult.entry.priceKRW.toLocaleString()})`);
    console.log(`  수수료: ₩${usResult.entry.commission.toLocaleString()}`);
    console.log(`\n매도: ${usResult.shares}주 × $${usResult.exit.priceUSD}`);
    console.log(`  (₩${usResult.exit.priceKRW.toLocaleString()})`);
    console.log(`  수수료: ₩${usResult.exit.commission.toLocaleString()}`);
    console.log(`  SEC Fee: ₩${usResult.exit.secFee.toLocaleString()}`);
    console.log(`\n양도소득세: ₩${usResult.tax.capitalGainsTax.toLocaleString()}`);
    console.log(`  (비과세: ₩${usResult.tax.taxFreeUsed.toLocaleString()})`);
    console.log(`\n총 비용: ₩${usResult.summary.totalFees.toLocaleString()}`);
    console.log(`총 세금: ₩${usResult.summary.totalTax.toLocaleString()}`);
    console.log(`순수익: ₩${usResult.summary.netProfit.toLocaleString()}`);
    console.log(`수익률: ${usResult.summary.returnRate.toFixed(2)}%`);

    console.log('\n✅ 세금/수수료 계산 테스트 완료!');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculateKoreaFees,
        calculateUSFees,
        testFeeCalculations
    };
}

// Run demo if called directly
if (require.main === module) {
    testFeeCalculations();
}
