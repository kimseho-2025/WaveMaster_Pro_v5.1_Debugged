/**
 * WaveMaster Pro v5.1 - Main Application Logic
 * 메인 애플리케이션 로직
 */

class WaveMasterApp {
  constructor() {
    this.csvData = null;
    this.analysisResult = null;
    this.currentMarket = 'KR';
    this.currentProfile = 'moderate';

    this.initializeEventListeners();
  }

  /**
   * 이벤트 리스너 초기화
   */
  initializeEventListeners() {
    // CSV 파일 업로드
    const fileInput = document.getElementById('csvFile');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
    }

    // 분석 시작 버튼
    const analyzeBtn = document.getElementById('analyzeBtn');
    if (analyzeBtn) {
      analyzeBtn.addEventListener('click', () => this.runAnalysis());
    }

    // 시장 선택
    const marketSelect = document.getElementById('marketSelect');
    if (marketSelect) {
      marketSelect.addEventListener('change', (e) => {
        this.currentMarket = e.target.value;
        this.updateResults();
      });
    }

    // 리스크 프로필 선택
    const profileSelect = document.getElementById('profileSelect');
    if (profileSelect) {
      profileSelect.addEventListener('change', (e) => {
        this.currentProfile = e.target.value;
        this.updateResults();
      });
    }

    // 프롬프트 복사 버튼
    const copyPhase1Btn = document.getElementById('copyPhase1');
    const copyPhase2Btn = document.getElementById('copyPhase2');

    if (copyPhase1Btn) {
      copyPhase1Btn.addEventListener('click', () => this.copyPrompt(1));
    }
    if (copyPhase2Btn) {
      copyPhase2Btn.addEventListener('click', () => this.copyPrompt(2));
    }
  }

  /**
   * CSV 파일 업로드 처리
   */
  async handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parser = new CSVParser();
      const result = parser.parse(text);

      if (!result.success) {
        this.showError(result.error);
        return;
      }

      this.csvData = result.data;

      // 데이터 검증
      const validation = parser.validate(result.data);

      this.showStatus(`✓ CSV 파일 로드 완료: ${result.data.length}개 데이터`, 'success');

      // 검증 결과 표시
      if (validation.issues.length > 0) {
        const warnings = validation.issues.filter(i => i.type === 'warning');
        if (warnings.length > 0) {
          this.showStatus(`⚠ ${warnings.length}개의 경고사항이 있습니다.`, 'warning');
        }
      }

      // 분석 버튼 활성화
      document.getElementById('analyzeBtn').disabled = false;

      // 데이터 미리보기 표시
      this.displayDataPreview(result.data, result.metadata);

    } catch (error) {
      this.showError(`파일 읽기 오류: ${error.message}`);
    }
  }

  /**
   * 분석 실행
   */
  runAnalysis() {
    if (!this.csvData || this.csvData.length === 0) {
      this.showError('먼저 CSV 파일을 업로드해주세요.');
      return;
    }

    try {
      this.showStatus('분석 중...', 'info');

      // 1. 기술적 지표 계산
      const techIndicators = new TechnicalIndicators(this.csvData);
      const indicators = techIndicators.calculateAll();

      // 2. 엘리어트 파동 분석
      const elliottWave = new ElliottWaveAnalysis(this.csvData);
      const elliott = elliottWave.analyze();

      // 3. 피보나치 분석
      const fibonacci = new FibonacciAnalysis(this.csvData);
      const fib = fibonacci.analyze();

      // 4. 코스톨라니 달걀 분석
      const costolany = new KostolanyEggAnalysis(this.csvData, indicators);
      const egg = costolany.analyze();

      // 5. 메타데이터
      const metadata = {
        symbol: document.getElementById('symbolName')?.value || '종목명',
        market: this.currentMarket,
        data_points: this.csvData.length,
        last_date: this.csvData[this.csvData.length - 1].date,
        current_price: this.csvData[this.csvData.length - 1].close,
        date_range: `${this.csvData[0].date} ~ ${this.csvData[this.csvData.length - 1].date}`
      };

      this.analysisResult = {
        metadata: metadata,
        technical_indicators: indicators,
        elliott_wave: elliott,
        fibonacci: fib,
        costolany_egg: egg
      };

      // 결과 표시
      this.displayResults();

      this.showStatus('✓ 분석 완료!', 'success');

    } catch (error) {
      this.showError(`분석 오류: ${error.message}`);
      console.error(error);
    }
  }

  /**
   * 결과 표시
   */
  displayResults() {
    // 기술적 지표
    this.displayTechnicalIndicators(this.analysisResult.technical_indicators);

    // 엘리어트 파동
    this.displayElliottWave(this.analysisResult.elliott_wave);

    // 피보나치
    this.displayFibonacci(this.analysisResult.fibonacci);

    // 코스톨라니 달걀
    this.displayKostolanyEgg(this.analysisResult.costolany_egg);

    // 리스크 & 세금 계산
    this.displayRiskAndTax();

    // 프롬프트 생성
    this.generatePrompts();

    // 결과 섹션 표시
    document.getElementById('results').style.display = 'block';
  }

  /**
   * 기술적 지표 표시
   */
  displayTechnicalIndicators(indicators) {
    const container = document.getElementById('technicalIndicators');
    if (!container) return;

    container.innerHTML = `
      <div class="indicator-grid">
        <div class="indicator-card">
          <h4>RSI (14)</h4>
          <div class="value ${this.getRSIClass(indicators.rsi_14)}">${indicators.rsi_14}</div>
          <div class="label">${this.getRSILabel(indicators.rsi_14)}</div>
        </div>

        <div class="indicator-card">
          <h4>MACD</h4>
          <div class="value">${indicators.macd.macd}</div>
          <div class="sub-value">Signal: ${indicators.macd.signal}</div>
          <div class="label ${indicators.macd.histogram > 0 ? 'bullish' : 'bearish'}">
            ${indicators.macd.histogram > 0 ? '상승' : '하락'}
          </div>
        </div>

        <div class="indicator-card">
          <h4>Bollinger Bands</h4>
          <div class="value">${indicators.bollinger.middle.toLocaleString()}</div>
          <div class="sub-value">Upper: ${indicators.bollinger.upper.toLocaleString()}</div>
          <div class="sub-value">Lower: ${indicators.bollinger.lower.toLocaleString()}</div>
        </div>

        <div class="indicator-card">
          <h4>Stochastic</h4>
          <div class="value">${indicators.stochastic.k}</div>
          <div class="sub-value">%D: ${indicators.stochastic.d}</div>
          <div class="label">${this.getStochasticLabel(indicators.stochastic.k)}</div>
        </div>

        <div class="indicator-card">
          <h4>Moving Averages</h4>
          <div class="ma-list">
            <div>MA5: ${indicators.ma.ma5.toLocaleString()}</div>
            <div>MA20: ${indicators.ma.ma20.toLocaleString()}</div>
            <div>MA60: ${indicators.ma.ma60.toLocaleString()}</div>
            <div>MA120: ${indicators.ma.ma120.toLocaleString()}</div>
          </div>
        </div>

        <div class="indicator-card">
          <h4>Volume Analysis</h4>
          <div class="value">${(indicators.volume.ratio).toFixed(2)}x</div>
          <div class="sub-value">Avg: ${indicators.volume.average.toLocaleString()}</div>
          <div class="label">${indicators.volume.ratio > 1.2 ? '거래량 증가' : '평균 수준'}</div>
        </div>

        <div class="indicator-card">
          <h4>ATR</h4>
          <div class="value">${indicators.atr.toLocaleString()}</div>
          <div class="label">변동성</div>
        </div>

        <div class="indicator-card">
          <h4>ADX</h4>
          <div class="value">${indicators.adx}</div>
          <div class="label">${this.getADXLabel(indicators.adx)}</div>
        </div>
      </div>
    `;
  }

  /**
   * 엘리어트 파동 표시
   */
  displayElliottWave(elliott) {
    const container = document.getElementById('elliottWave');
    if (!container) return;

    const prediction = new ElliottWaveAnalysis([]).predictFutureWaves(elliott.current_wave);

    container.innerHTML = `
      <div class="elliott-info">
        <div class="wave-current">
          <h4>현재 파동</h4>
          <div class="wave-name">${elliott.current_wave}</div>
          <div class="wave-strength">강도: ${(elliott.wave_strength * 100).toFixed(0)}%</div>
        </div>

        <div class="wave-targets">
          <h4>목표가</h4>
          <div class="target">
            <span class="label">다음 목표:</span>
            <span class="value">${elliott.next_target ? elliott.next_target.toLocaleString() : 'N/A'}원</span>
          </div>
          <div class="target">
            <span class="label">조정 레벨:</span>
            <span class="value">${elliott.correction_level ? elliott.correction_level.toLocaleString() : 'N/A'}원</span>
          </div>
        </div>

        <div class="wave-prediction">
          <h4>향후 전망</h4>
          <div class="prediction-item">
            <strong>다음 파동:</strong> ${prediction.next}
          </div>
          <div class="prediction-item">
            <strong>예상 움직임:</strong> ${prediction.expected_move || prediction.expected_correction}
          </div>
          <div class="prediction-item">
            <strong>이후 전개:</strong> ${prediction.then}
          </div>
        </div>

        <div class="confidence">
          신뢰도: ${(elliott.confidence * 100).toFixed(0)}%
        </div>
      </div>
    `;
  }

  /**
   * 피보나치 표시
   */
  displayFibonacci(fib) {
    const container = document.getElementById('fibonacci');
    if (!container) return;

    container.innerHTML = `
      <div class="fibonacci-info">
        <div class="fib-section">
          <h4>되돌림 레벨 (Retracement)</h4>
          <div class="fib-levels">
            <div class="fib-level">
              <span class="label">0% (고점):</span>
              <span class="value">${fib.retracement.levels.r0.toLocaleString()}원</span>
            </div>
            <div class="fib-level golden">
              <span class="label">38.2%:</span>
              <span class="value">${fib.retracement.levels.r382.toLocaleString()}원</span>
            </div>
            <div class="fib-level">
              <span class="label">50.0%:</span>
              <span class="value">${fib.retracement.levels.r500.toLocaleString()}원</span>
            </div>
            <div class="fib-level golden important">
              <span class="label">61.8% ⭐:</span>
              <span class="value">${fib.retracement.levels.r618.toLocaleString()}원</span>
            </div>
            <div class="fib-level">
              <span class="label">100% (저점):</span>
              <span class="value">${fib.retracement.levels.r1.toLocaleString()}원</span>
            </div>
          </div>
        </div>

        <div class="fib-section">
          <h4>확장 레벨 (Extension)</h4>
          <div class="fib-levels">
            <div class="fib-level golden important">
              <span class="label">161.8% ⭐:</span>
              <span class="value">${fib.extension.levels.e1618.toLocaleString()}원</span>
            </div>
            <div class="fib-level">
              <span class="label">261.8%:</span>
              <span class="value">${fib.extension.levels.e2618.toLocaleString()}원</span>
            </div>
          </div>
        </div>

        ${fib.current_level.nearest_level ? `
          <div class="current-level-alert">
            <strong>⚠ 현재 피보나치 레벨 근처:</strong>
            ${fib.current_level.nearest_level.level} (${fib.current_level.nearest_level.price.toLocaleString()}원)
            <br>
            <small>${fib.current_level.nearest_level.significance.description}</small>
          </div>
        ` : ''}
      </div>
    `;
  }

  /**
   * 코스톨라니 달걀 표시
   */
  displayKostolanyEgg(egg) {
    const container = document.getElementById('kostolanyEgg');
    if (!container) return;

    container.innerHTML = `
      <div class="egg-info">
        <div class="egg-phase">
          <h4>현재 국면</h4>
          <div class="phase-name">${egg.phase_name}</div>
          <div class="phase-code">Phase ${egg.phase}</div>
        </div>

        <div class="egg-sentiment">
          <h4>시장 심리</h4>
          <div class="sentiment-list">
            ${egg.sentiment.map(s => `<div class="sentiment-item">${s}</div>`).join('')}
          </div>
        </div>

        <div class="egg-action">
          <h4>권장 행동</h4>
          <div class="action-recommendation ${this.getActionClass(egg.action)}">
            ${egg.action}
          </div>
        </div>

        <div class="egg-psychology">
          <h4>투자자 심리</h4>
          <div class="psychology-grid">
            <div><strong>투자 심리:</strong> ${egg.market_psychology.investor_sentiment}</div>
            <div><strong>스마트 머니:</strong> ${egg.market_psychology.smart_money}</div>
            <div><strong>개인 투자자:</strong> ${egg.market_psychology.retail_investors}</div>
            <div><strong>시장 분위기:</strong> ${egg.market_psychology.market_mood}</div>
          </div>
        </div>

        <div class="egg-timing">
          <h4>타이밍 조언</h4>
          <div class="timing-grid">
            <div><strong>진입:</strong> ${egg.timing.entry}</div>
            <div><strong>청산:</strong> ${egg.timing.exit}</div>
            <div><strong>전략:</strong> ${egg.timing.strategy}</div>
            <div><strong>리스크:</strong> <span class="risk-${egg.timing.risk_level.toLowerCase()}">${egg.timing.risk_level}</span></div>
            <div><strong>투자 기간:</strong> ${egg.timing.time_horizon}</div>
          </div>
        </div>

        <div class="confidence">
          신뢰도: ${(egg.confidence * 100).toFixed(0)}%
        </div>
      </div>
    `;
  }

  /**
   * 리스크 & 세금 계산 표시
   */
  displayRiskAndTax() {
    const entryPrice = parseInt(document.getElementById('entryPrice')?.value) || this.csvData[this.csvData.length - 1].close;
    const investmentAmount = parseInt(document.getElementById('investmentAmount')?.value) || 10000000;

    // 리스크 프로필
    const riskManager = new RiskProfileManager();
    const profileComparison = riskManager.compareProfiles(entryPrice, investmentAmount);

    const container = document.getElementById('riskTax');
    if (!container) return;

    let html = '<h3>리스크 프로필 비교</h3><div class="profile-comparison">';

    for (const [key, data] of Object.entries(profileComparison)) {
      html += `
        <div class="profile-card ${key === this.currentProfile ? 'active' : ''}">
          <h4>${data.profile_name}</h4>
          <div class="profile-prices">
            <div class="price-item">
              <span class="label">진입가:</span>
              <span class="value">${data.prices.entry_price.toLocaleString()}원</span>
            </div>
            <div class="price-item stop-loss">
              <span class="label">손절가:</span>
              <span class="value">${data.prices.stop_loss.toLocaleString()}원</span>
            </div>
            <div class="price-item target">
              <span class="label">목표가 1:</span>
              <span class="value">${data.prices.target_1.toLocaleString()}원</span>
            </div>
            <div class="price-item target">
              <span class="label">목표가 2:</span>
              <span class="value">${data.prices.target_2.toLocaleString()}원</span>
            </div>
          </div>
          <div class="profile-stats">
            <div>포지션: ${data.position.shares}주 (${data.position.position_percent}%)</div>
            <div>최대 손실: ${data.max_loss.toLocaleString()}원</div>
            <div>최대 수익 1: ${data.max_gain_1.toLocaleString()}원</div>
            <div>최대 수익 2: ${data.max_gain_2.toLocaleString()}원</div>
          </div>
        </div>
      `;
    }

    html += '</div>';

    // 세금/수수료 계산
    html += '<h3 class="mt-4">세금/수수료 계산</h3>';

    const profile = profileComparison[this.currentProfile];
    const taxCalc = new TaxCalculator(this.currentMarket);

    const scenarios = [
      { name: '손절', price: profile.prices.stop_loss },
      { name: '목표가 1', price: profile.prices.target_1 },
      { name: '목표가 2', price: profile.prices.target_2 }
    ];

    html += '<div class="tax-scenarios">';

    scenarios.forEach(scenario => {
      const result = taxCalc.calculate(entryPrice, scenario.price, profile.position.shares);

      html += `
        <div class="tax-card">
          <h4>${scenario.name} (${scenario.price.toLocaleString()}원)</h4>
          <div class="tax-details">
            <div class="detail-row">
              <span>총 매도액:</span>
              <span>${(this.currentMarket === 'KR' ? result.sell_income.amount : result.sell_income.amount_usd).toLocaleString()}</span>
            </div>
            <div class="detail-row">
              <span>수수료/세금:</span>
              <span class="negative">-${(this.currentMarket === 'KR' ? result.sell_income.total_cost : result.sell_income.total_cost_usd).toLocaleString()}</span>
            </div>
            ${this.currentMarket === 'US' && result.profit.capital_gains_tax_krw > 0 ? `
              <div class="detail-row">
                <span>양도소득세:</span>
                <span class="negative">-${result.profit.capital_gains_tax_krw.toLocaleString()}원</span>
              </div>
            ` : ''}
            <div class="detail-row total">
              <span><strong>실제 수익:</strong></span>
              <span class="${result.profit.net_profit >= 0 ? 'positive' : 'negative'}">
                <strong>${(this.currentMarket === 'KR' ? result.profit.net_profit : result.profit.final_profit_krw).toLocaleString()}원 (${result.profit.profit_rate}%)</strong>
              </span>
            </div>
          </div>
        </div>
      `;
    });

    html += '</div>';

    container.innerHTML = html;
  }

  /**
   * 프롬프트 생성
   */
  generatePrompts() {
    const generator = new PromptGenerator(this.analysisResult);

    const phase1 = generator.generatePhase1Prompt();
    const phase2Container = document.getElementById('prompt2');

    document.getElementById('prompt1').textContent = phase1;

    if (phase2Container) {
      phase2Container.textContent = '1차 검증 완료 후 생성됩니다.';
    }
  }

  /**
   * 프롬프트 복사
   */
  copyPrompt(phase) {
    const textArea = document.getElementById(`prompt${phase}`);
    if (!textArea) return;

    navigator.clipboard.writeText(textArea.textContent).then(() => {
      this.showStatus(`✓ Phase ${phase} 프롬프트 복사됨!`, 'success');
    }).catch(err => {
      this.showError(`복사 실패: ${err.message}`);
    });
  }

  /**
   * 데이터 미리보기 표시
   */
  displayDataPreview(data, metadata) {
    const container = document.getElementById('dataPreview');
    if (!container) return;

    const preview = data.slice(-10).reverse(); // 최근 10개

    let html = `
      <h3>데이터 미리보기</h3>
      <div class="metadata">
        <span>총 ${metadata.total_rows}개</span>
        <span>${metadata.date_range}</span>
      </div>
      <table class="preview-table">
        <thead>
          <tr>
            <th>날짜</th>
            <th>종가</th>
            <th>시가</th>
            <th>고가</th>
            <th>저가</th>
            <th>거래량</th>
          </tr>
        </thead>
        <tbody>
    `;

    preview.forEach(row => {
      html += `
        <tr>
          <td>${row.date}</td>
          <td>${row.close.toLocaleString()}</td>
          <td>${row.open.toLocaleString()}</td>
          <td>${row.high.toLocaleString()}</td>
          <td>${row.low.toLocaleString()}</td>
          <td>${row.volume.toLocaleString()}</td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
  }

  /**
   * Helper: RSI 클래스
   */
  getRSIClass(rsi) {
    if (rsi > 70) return 'overbought';
    if (rsi < 30) return 'oversold';
    return 'neutral';
  }

  getRSILabel(rsi) {
    if (rsi > 70) return '과매수';
    if (rsi < 30) return '과매도';
    return '중립';
  }

  getStochasticLabel(k) {
    if (k > 80) return '과매수';
    if (k < 20) return '과매도';
    return '중립';
  }

  getADXLabel(adx) {
    if (adx > 50) return '매우 강한 추세';
    if (adx > 25) return '강한 추세';
    if (adx > 20) return '보통 추세';
    return '약한 추세';
  }

  getActionClass(action) {
    if (action.includes('Accumulate') || action.includes('매수')) return 'buy';
    if (action.includes('Sell') || action.includes('매도')) return 'sell';
    return 'hold';
  }

  /**
   * 상태 메시지 표시
   */
  showStatus(message, type = 'info') {
    const status = document.getElementById('status');
    if (!status) return;

    status.textContent = message;
    status.className = `status status-${type}`;
    status.style.display = 'block';

    if (type === 'success' || type === 'info') {
      setTimeout(() => {
        status.style.display = 'none';
      }, 5000);
    }
  }

  showError(message) {
    this.showStatus(`❌ ${message}`, 'error');
  }

  updateResults() {
    if (this.analysisResult) {
      this.displayResults();
    }
  }
}

// 앱 초기화
let app;
document.addEventListener('DOMContentLoaded', () => {
  app = new WaveMasterApp();
});
