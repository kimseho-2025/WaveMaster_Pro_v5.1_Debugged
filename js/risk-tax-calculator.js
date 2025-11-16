/**
 * WaveMaster Pro v5.1 - Risk Profile & Tax Calculator
 * 리스크 프로필 관리 및 세금/수수료 계산 모듈
 */

class RiskProfileManager {
  constructor() {
    this.profiles = {
      conservative: {
        name: '보수적',
        stop_loss_percent: -5,
        target_1_percent: 10,
        target_2_percent: 15,
        position_size_percent: 30,
        description: '안정적인 수익 추구, 손실 최소화',
        suitable_for: '투자 초보자, 은퇴 준비자'
      },
      moderate: {
        name: '중립적',
        stop_loss_percent: -7,
        target_1_percent: 15,
        target_2_percent: 25,
        position_size_percent: 50,
        description: '균형잡힌 위험-수익 비율',
        suitable_for: '일반 투자자'
      },
      aggressive: {
        name: '공격적',
        stop_loss_percent: -10,
        target_1_percent: 30,
        target_2_percent: 50,
        position_size_percent: 70,
        description: '높은 수익 추구, 큰 변동성 감수',
        suitable_for: '경험 많은 투자자'
      }
    };
  }

  /**
   * 리스크 프로필별 가격 계산
   */
  calculatePrices(entryPrice, profile = 'moderate') {
    const p = this.profiles[profile];

    return {
      profile: profile,
      profile_name: p.name,
      entry_price: entryPrice,
      stop_loss: Math.round(entryPrice * (1 + p.stop_loss_percent / 100)),
      target_1: Math.round(entryPrice * (1 + p.target_1_percent / 100)),
      target_2: Math.round(entryPrice * (1 + p.target_2_percent / 100)),
      position_size_percent: p.position_size_percent,
      risk_reward_ratio_1: Math.abs(p.target_1_percent / p.stop_loss_percent).toFixed(2),
      risk_reward_ratio_2: Math.abs(p.target_2_percent / p.stop_loss_percent).toFixed(2)
    };
  }

  /**
   * 투자금액 기반 포지션 크기 계산
   */
  calculatePosition(totalCapital, entryPrice, profile = 'moderate') {
    const p = this.profiles[profile];
    const positionCapital = totalCapital * (p.position_size_percent / 100);
    const shares = Math.floor(positionCapital / entryPrice);

    return {
      total_capital: totalCapital,
      position_capital: Math.round(positionCapital),
      shares: shares,
      actual_investment: shares * entryPrice,
      remaining_capital: totalCapital - (shares * entryPrice),
      position_percent: parseFloat(((shares * entryPrice / totalCapital) * 100).toFixed(2))
    };
  }

  /**
   * 리스크 평가
   */
  assessRisk(currentPrice, entryPrice, profile = 'moderate') {
    const p = this.profiles[profile];
    const currentReturn = ((currentPrice - entryPrice) / entryPrice) * 100;

    const stopLossPrice = entryPrice * (1 + p.stop_loss_percent / 100);
    const distanceToStopLoss = ((currentPrice - stopLossPrice) / entryPrice) * 100;

    const riskLevel = currentReturn < p.stop_loss_percent / 2 ? 'high' :
                      currentReturn < 0 ? 'moderate' :
                      currentReturn > p.target_1_percent / 2 ? 'low' : 'moderate';

    return {
      current_return_percent: parseFloat(currentReturn.toFixed(2)),
      distance_to_stop_loss_percent: parseFloat(distanceToStopLoss.toFixed(2)),
      risk_level: riskLevel,
      recommendation: this._getRiskRecommendation(riskLevel, currentReturn, p)
    };
  }

  /**
   * 리스크 기반 권장사항
   */
  _getRiskRecommendation(riskLevel, currentReturn, profile) {
    if (riskLevel === 'high') {
      return '손절 가격 접근 중. 포지션 정리를 고려하세요.';
    } else if (currentReturn > profile.target_1_percent) {
      return '목표가 1 달성. 일부 차익 실현을 고려하세요.';
    } else if (currentReturn > profile.target_1_percent / 2) {
      return '수익 증가 중. 손절가를 진입가로 상향 조정하세요.';
    }
    return '포지션 유지. 계획대로 진행하세요.';
  }

  /**
   * 모든 프로필 비교
   */
  compareProfiles(entryPrice, totalCapital) {
    const comparison = {};

    for (const [key, profile] of Object.entries(this.profiles)) {
      const prices = this.calculatePrices(entryPrice, key);
      const position = this.calculatePosition(totalCapital, entryPrice, key);

      comparison[key] = {
        profile_name: profile.name,
        prices: prices,
        position: position,
        max_loss: Math.round(position.actual_investment * (profile.stop_loss_percent / 100)),
        max_gain_1: Math.round(position.actual_investment * (profile.target_1_percent / 100)),
        max_gain_2: Math.round(position.actual_investment * (profile.target_2_percent / 100))
      };
    }

    return comparison;
  }
}


class TaxCalculator {
  constructor(market = 'KR') {
    this.market = market;

    // 한국 주식 세금/수수료
    this.KR_FEES = {
      buy_commission: 0.00015,      // 0.015% 매수 수수료
      sell_commission: 0.00015,     // 0.015% 매도 수수료
      transaction_tax: 0.0023,      // 0.23% 증권거래세
      rural_tax: 0.00035,           // 0.035% 농어촌특별세 (거래세의 15%)
      other_fee: 0.0000007,         // 0.00007% 유관기관 수수료
      total_rate: 0.0028057         // 총 0.28057%
    };

    // 미국 주식 세금/수수료
    this.US_FEES = {
      buy_commission: 0.00007,      // 0.007% 매수 수수료
      sell_commission: 0.00007,     // 0.007% 매도 수수료
      sec_fee: 0.0000278,           // 0.00278% SEC Fee
      taf_fee: 0.00000166,          // 0.000166% TAF Fee
      capital_gains_tax: 0.22,      // 22% 양도소득세 (250만원 초과분)
      dividend_tax: 0.15,           // 15% 배당소득세
      tax_exemption: 2500000        // 250만원 공제
    };
  }

  /**
   * 한국 주식 세금/수수료 계산
   */
  calculateKR(entryPrice, exitPrice, shares) {
    const buyAmount = entryPrice * shares;
    const sellAmount = exitPrice * shares;

    // 매수 비용
    const buyCommission = buyAmount * this.KR_FEES.buy_commission;
    const buyOtherFee = buyAmount * this.KR_FEES.other_fee;
    const totalBuyCost = buyCommission + buyOtherFee;

    // 실제 매수 주식 수 (수수료 차감 후)
    const actualShares = shares;
    const actualBuyAmount = buyAmount + totalBuyCost;

    // 매도 비용
    const sellCommission = sellAmount * this.KR_FEES.sell_commission;
    const transactionTax = sellAmount * this.KR_FEES.transaction_tax;
    const ruralTax = transactionTax * (this.KR_FEES.rural_tax / this.KR_FEES.transaction_tax);
    const sellOtherFee = sellAmount * this.KR_FEES.other_fee;
    const totalSellCost = sellCommission + transactionTax + ruralTax + sellOtherFee;

    // 실제 수령액
    const netSellAmount = sellAmount - totalSellCost;

    // 수익/손실
    const grossProfit = sellAmount - buyAmount;
    const netProfit = netSellAmount - actualBuyAmount;
    const profitRate = (netProfit / actualBuyAmount) * 100;

    return {
      market: 'KR',
      entry_price: entryPrice,
      exit_price: exitPrice,
      shares: shares,
      buy_costs: {
        amount: Math.round(buyAmount),
        commission: Math.round(buyCommission),
        other_fees: Math.round(buyOtherFee),
        total_cost: Math.round(totalBuyCost),
        total_payment: Math.round(actualBuyAmount)
      },
      sell_income: {
        amount: Math.round(sellAmount),
        commission: Math.round(sellCommission),
        transaction_tax: Math.round(transactionTax),
        rural_tax: Math.round(ruralTax),
        other_fees: Math.round(sellOtherFee),
        total_cost: Math.round(totalSellCost),
        net_income: Math.round(netSellAmount)
      },
      profit: {
        gross_profit: Math.round(grossProfit),
        net_profit: Math.round(netProfit),
        profit_rate: parseFloat(profitRate.toFixed(2)),
        total_fees_paid: Math.round(totalBuyCost + totalSellCost)
      }
    };
  }

  /**
   * 미국 주식 세금/수수료 계산
   */
  calculateUS(entryPrice, exitPrice, shares, exchangeRate = 1400) {
    const buyAmountUSD = entryPrice * shares;
    const sellAmountUSD = exitPrice * shares;

    // 매수 비용 (USD)
    const buyCommissionUSD = buyAmountUSD * this.US_FEES.buy_commission;
    const totalBuyCostUSD = buyCommissionUSD;
    const actualBuyAmountUSD = buyAmountUSD + totalBuyCostUSD;

    // 매도 비용 (USD)
    const sellCommissionUSD = sellAmountUSD * this.US_FEES.sell_commission;
    const secFeeUSD = sellAmountUSD * this.US_FEES.sec_fee;
    const tafFeeUSD = sellAmountUSD * this.US_FEES.taf_fee;
    const totalSellCostUSD = sellCommissionUSD + secFeeUSD + tafFeeUSD;
    const netSellAmountUSD = sellAmountUSD - totalSellCostUSD;

    // 수익 (USD)
    const grossProfitUSD = sellAmountUSD - buyAmountUSD;
    const netProfitUSD = netSellAmountUSD - actualBuyAmountUSD;

    // 원화 환산
    const grossProfitKRW = grossProfitUSD * exchangeRate;
    const netProfitBeforeTaxKRW = netProfitUSD * exchangeRate;

    // 양도소득세 (250만원 공제 후)
    let capitalGainsTax = 0;
    if (grossProfitKRW > this.US_FEES.tax_exemption) {
      const taxableAmount = grossProfitKRW - this.US_FEES.tax_exemption;
      capitalGainsTax = taxableAmount * this.US_FEES.capital_gains_tax;
    }

    // 최종 수익 (세후)
    const finalProfitKRW = netProfitBeforeTaxKRW - capitalGainsTax;
    const profitRate = (finalProfitKRW / (actualBuyAmountUSD * exchangeRate)) * 100;

    return {
      market: 'US',
      exchange_rate: exchangeRate,
      entry_price_usd: entryPrice,
      exit_price_usd: exitPrice,
      shares: shares,
      buy_costs: {
        amount_usd: parseFloat(buyAmountUSD.toFixed(2)),
        commission_usd: parseFloat(buyCommissionUSD.toFixed(2)),
        total_cost_usd: parseFloat(totalBuyCostUSD.toFixed(2)),
        total_payment_usd: parseFloat(actualBuyAmountUSD.toFixed(2)),
        total_payment_krw: Math.round(actualBuyAmountUSD * exchangeRate)
      },
      sell_income: {
        amount_usd: parseFloat(sellAmountUSD.toFixed(2)),
        commission_usd: parseFloat(sellCommissionUSD.toFixed(2)),
        sec_fee_usd: parseFloat(secFeeUSD.toFixed(2)),
        taf_fee_usd: parseFloat(tafFeeUSD.toFixed(2)),
        total_cost_usd: parseFloat(totalSellCostUSD.toFixed(2)),
        net_income_usd: parseFloat(netSellAmountUSD.toFixed(2)),
        net_income_krw: Math.round(netSellAmountUSD * exchangeRate)
      },
      profit: {
        gross_profit_usd: parseFloat(grossProfitUSD.toFixed(2)),
        gross_profit_krw: Math.round(grossProfitKRW),
        net_profit_before_tax_krw: Math.round(netProfitBeforeTaxKRW),
        capital_gains_tax_krw: Math.round(capitalGainsTax),
        final_profit_krw: Math.round(finalProfitKRW),
        profit_rate: parseFloat(profitRate.toFixed(2)),
        tax_exemption_used: Math.min(grossProfitKRW, this.US_FEES.tax_exemption)
      }
    };
  }

  /**
   * 시장별 계산 (자동 선택)
   */
  calculate(entryPrice, exitPrice, shares, exchangeRate = 1400) {
    if (this.market === 'KR') {
      return this.calculateKR(entryPrice, exitPrice, shares);
    } else {
      return this.calculateUS(entryPrice, exitPrice, shares, exchangeRate);
    }
  }

  /**
   * 복수 시나리오 계산
   */
  calculateScenarios(entryPrice, shares, market = 'KR') {
    const scenarios = [
      { name: '손절 (-10%)', exitPrice: entryPrice * 0.9 },
      { name: '소폭 손실 (-5%)', exitPrice: entryPrice * 0.95 },
      { name: '본전', exitPrice: entryPrice },
      { name: '소폭 수익 (+5%)', exitPrice: entryPrice * 1.05 },
      { name: '목표 1 (+15%)', exitPrice: entryPrice * 1.15 },
      { name: '목표 2 (+30%)', exitPrice: entryPrice * 1.30 },
      { name: '큰 수익 (+50%)', exitPrice: entryPrice * 1.50 }
    ];

    const calculator = new TaxCalculator(market);
    const results = scenarios.map(scenario => {
      const calc = calculator.calculate(entryPrice, scenario.exitPrice, shares);
      return {
        scenario: scenario.name,
        exit_price: Math.round(scenario.exitPrice),
        ...calc
      };
    });

    return results;
  }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RiskProfileManager, TaxCalculator };
}
