# WaveMaster Pro v5.1 - Investment Tax Calculator

한국 및 미국 주식 시장의 세금과 수수료를 정확하게 계산하는 투자 계산기입니다.

## 주요 기능

### 한국 주식 (KOSPI/KOSDAQ)
- 매수/매도 수수료 계산
- 증권거래세 계산 (KOSPI: 0.23%, KOSDAQ: 0.15%)
- 농어촌특별세 계산 (거래세의 15%)
- 유관기관 수수료
- 순수익 및 수익률 산출

### 미국 주식 (NYSE/NASDAQ)
- 매수/매도 수수료 계산
- SEC Fee 계산
- TAF Fee 계산
- 양도소득세 계산 (250만원 초과분 22%)
- 배당소득세 계산 (15%)
- 환율 적용 및 KRW 환산

## 설치 및 실행

### 요구사항
- Node.js 12.0.0 이상

### 설치
```bash
git clone <repository-url>
cd WaveMaster_Pro_v5.1_Debugged
```

### 사용법

#### 1. 데모 실행
```bash
npm run demo
```

#### 2. 테스트 실행
```bash
npm test
```

#### 3. 코드에서 사용
```javascript
const { calculateKoreaFees, calculateUSFees } = require('./taxCalculator.js');

// 한국 주식 계산
const krResult = calculateKoreaFees(
    10000000,  // 투자금: 1천만원
    80000,     // 진입가: 8만원
    100000,    // 현재가: 10만원
    124,       // 주식수: 124주
    false      // KOSPI (true면 KOSDAQ)
);

console.log(`순수익: ₩${krResult.summary.netProfit.toLocaleString()}`);
console.log(`수익률: ${krResult.summary.returnRate.toFixed(2)}%`);

// 미국 주식 계산
const usResult = calculateUSFees(
    10000000,  // 투자금: 1천만원
    150,       // 진입가: $150
    180,       // 현재가: $180
    50,        // 주식수: 50주
    1350,      // 환율: 1,350원
    0          // 배당금 (선택)
);

console.log(`순수익: ₩${usResult.summary.netProfit.toLocaleString()}`);
console.log(`수익률: ${usResult.summary.returnRate.toFixed(2)}%`);
```

## API 문서

### calculateKoreaFees(investmentAmount, entryPrice, exitPrice, shares, isKosdaq)

한국 주식의 세금과 수수료를 계산합니다.

**Parameters:**
- `investmentAmount` (number): 투자 금액 (KRW)
- `entryPrice` (number): 진입 가격 (KRW)
- `exitPrice` (number): 청산 가격 (KRW)
- `shares` (number): 주식 수
- `isKosdaq` (boolean, optional): KOSDAQ 여부 (기본값: false)

**Returns:** 계산 결과 객체
```javascript
{
    market: 'KOSPI' | 'KOSDAQ',
    investment: number,
    shares: number,
    entry: {
        price: number,
        value: number,
        commission: number,
        otherFees: number,
        total: number
    },
    exit: {
        price: number,
        value: number,
        commission: number,
        transactionTax: number,
        ruralTax: number,
        otherFees: number,
        total: number
    },
    summary: {
        totalFees: number,
        grossProfit: number,
        netProfit: number,
        returnRate: number,
        feeRate: number
    }
}
```

### calculateUSFees(investmentKRW, entryPriceUSD, exitPriceUSD, sharesUS, exchangeRate, dividendUSD)

미국 주식의 세금과 수수료를 계산합니다.

**Parameters:**
- `investmentKRW` (number): 투자 금액 (KRW)
- `entryPriceUSD` (number): 진입 가격 (USD)
- `exitPriceUSD` (number): 청산 가격 (USD)
- `sharesUS` (number): 주식 수
- `exchangeRate` (number): 환율 (KRW/USD)
- `dividendUSD` (number, optional): 배당금 (USD, 기본값: 0)

**Returns:** 계산 결과 객체
```javascript
{
    market: 'US',
    exchangeRate: number,
    investment: {
        krw: number,
        usd: number
    },
    shares: number,
    entry: {
        priceUSD: number,
        priceKRW: number,
        valueKRW: number,
        commission: number
    },
    exit: {
        priceUSD: number,
        priceKRW: number,
        valueKRW: number,
        commission: number,
        secFee: number,
        tafFee: number
    },
    tax: {
        capitalGainsTax: number,
        taxFreeUsed: number,
        dividendTax: number,
        total: number
    },
    summary: {
        totalFees: number,
        totalTax: number,
        grossProfit: number,
        netProfit: number,
        returnRate: number,
        effectiveCostRate: number
    }
}
```

## 세금 및 수수료 상세

### 한국 주식
| 항목 | KOSPI | KOSDAQ | 비고 |
|------|-------|--------|------|
| 매수 수수료 | 0.015% | 0.015% | 증권사별 차이 있음 |
| 매도 수수료 | 0.015% | 0.015% | 증권사별 차이 있음 |
| 증권거래세 | 0.23% | 0.15% | 매도 시만 |
| 농어촌특별세 | 거래세의 15% | 거래세의 15% | 매도 시만 |

### 미국 주식
| 항목 | 요율 | 비고 |
|------|------|------|
| 매수 수수료 | 0.007% | 증권사별 차이 있음 |
| 매도 수수료 | 0.007% | 증권사별 차이 있음 |
| SEC Fee | 0.00278% | 매도 시만 |
| TAF Fee | 0.000166% | 매도 시만 |
| 양도소득세 | 22% | 250만원 초과분 |
| 배당소득세 | 15% | 배당 수령 시 |

## 주의사항

1. 모든 계산은 소수점 이하를 버림 처리합니다.
2. 수수료율은 증권사별로 다를 수 있습니다.
3. 세법은 변경될 수 있으므로 최신 정보를 확인하세요.
4. 본 계산기는 참고용이며, 실제 거래 시 정확한 금액은 증권사에 확인하세요.

## 라이선스

MIT License

## 버전

v5.1.0 - Debugged Edition