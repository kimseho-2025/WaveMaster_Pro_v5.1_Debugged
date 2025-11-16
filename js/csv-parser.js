/**
 * WaveMaster Pro v5.1 - CSV Parser & Data Validator
 * CSV 파일 파싱 및 데이터 검증 모듈
 */

class CSVParser {
  constructor() {
    this.requiredColumns = ['날짜', '종가', '시가', '고가', '저가', '거래량'];
    this.englishColumns = ['Date', 'Close', 'Open', 'High', 'Low', 'Volume'];
  }

  /**
   * CSV 텍스트를 파싱하여 객체 배열로 변환
   */
  parse(csvText) {
    try {
      // 줄 단위로 분리
      const lines = csvText.trim().split('\n');

      if (lines.length < 2) {
        throw new Error('CSV 파일이 너무 짧습니다. 최소 2줄(헤더 + 데이터) 필요합니다.');
      }

      // 헤더 파싱
      const header = this._parseCSVLine(lines[0]);
      const columnMapping = this._mapColumns(header);

      // 데이터 파싱
      const data = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue; // 빈 줄 스킵

        const values = this._parseCSVLine(line);

        try {
          const row = this._parseRow(values, columnMapping);
          data.push(row);
        } catch (error) {
          console.warn(`Line ${i + 1} 파싱 오류:`, error.message);
          // 오류가 있는 줄은 스킵하고 계속 진행
        }
      }

      if (data.length === 0) {
        throw new Error('유효한 데이터가 없습니다.');
      }

      // 날짜 순으로 정렬 (과거 → 현재)
      data.sort((a, b) => new Date(a.date) - new Date(b.date));

      return {
        success: true,
        data: data,
        metadata: {
          total_rows: data.length,
          date_range: `${data[0].date} ~ ${data[data.length - 1].date}`,
          first_date: data[0].date,
          last_date: data[data.length - 1].date,
          columns: header
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }

  /**
   * CSV 라인 파싱 (쉼표 구분, 따옴표 처리)
   */
  _parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }

  /**
   * 컬럼 매핑 (한글/영문 컬럼명 지원)
   */
  _mapColumns(header) {
    const mapping = {};

    const columnNames = {
      date: ['날짜', 'Date', 'date', '일자'],
      close: ['종가', 'Close', 'close', '종가(원)'],
      open: ['시가', 'Open', 'open', '시가(원)'],
      high: ['고가', 'High', 'high', '고가(원)'],
      low: ['저가', 'Low', 'low', '저가(원)'],
      volume: ['거래량', 'Volume', 'volume', '거래량(주)']
    };

    for (let i = 0; i < header.length; i++) {
      const col = header[i].replace(/"/g, '').trim();

      for (const [key, names] of Object.entries(columnNames)) {
        if (names.includes(col)) {
          mapping[key] = i;
          break;
        }
      }
    }

    // 필수 컬럼 확인
    const required = ['date', 'close', 'open', 'high', 'low', 'volume'];
    for (const req of required) {
      if (mapping[req] === undefined) {
        throw new Error(`필수 컬럼 '${req}'를 찾을 수 없습니다.`);
      }
    }

    return mapping;
  }

  /**
   * 데이터 행 파싱
   */
  _parseRow(values, mapping) {
    const dateStr = values[mapping.date].replace(/"/g, '').trim();
    const date = this._parseDate(dateStr);

    const close = this._parseNumber(values[mapping.close]);
    const open = this._parseNumber(values[mapping.open]);
    const high = this._parseNumber(values[mapping.high]);
    const low = this._parseNumber(values[mapping.low]);
    const volume = this._parseNumber(values[mapping.volume]);

    // 데이터 검증
    if (high < low) {
      throw new Error(`고가(${high})가 저가(${low})보다 낮습니다.`);
    }
    if (close > high || close < low) {
      throw new Error(`종가(${close})가 고가(${high})~저가(${low}) 범위를 벗어났습니다.`);
    }
    if (open > high || open < low) {
      throw new Error(`시가(${open})가 고가(${high})~저가(${low}) 범위를 벗어났습니다.`);
    }
    if (volume < 0) {
      throw new Error(`거래량(${volume})이 음수입니다.`);
    }

    return {
      date: date,
      close: close,
      open: open,
      high: high,
      low: low,
      volume: volume
    };
  }

  /**
   * 날짜 파싱
   */
  _parseDate(dateStr) {
    // 다양한 날짜 형식 지원
    // 예: "2025.11.14", "2025-11-14", "11/14/2025", "2025년 11월 14일"

    // 한글 제거
    let cleaned = dateStr.replace(/[년월일\s]/g, '-');
    cleaned = cleaned.replace(/\.+/g, '-');
    cleaned = cleaned.replace(/\/+/g, '-');
    cleaned = cleaned.replace(/-+/g, '-');
    cleaned = cleaned.replace(/^-|-$/g, '');

    // YYYY-MM-DD 형식으로 변환
    const parts = cleaned.split('-');

    if (parts.length === 3) {
      let year, month, day;

      if (parts[0].length === 4) {
        // YYYY-MM-DD
        [year, month, day] = parts;
      } else {
        // MM-DD-YYYY or DD-MM-YYYY
        if (parseInt(parts[0]) > 12) {
          // DD-MM-YYYY
          [day, month, year] = parts;
        } else {
          // MM-DD-YYYY
          [month, day, year] = parts;
        }
      }

      // 2자리 숫자로 패딩
      month = month.padStart(2, '0');
      day = day.padStart(2, '0');

      const formattedDate = `${year}-${month}-${day}`;

      // 유효성 검증
      const dateObj = new Date(formattedDate);
      if (isNaN(dateObj.getTime())) {
        throw new Error(`유효하지 않은 날짜: ${dateStr}`);
      }

      return formattedDate;
    }

    throw new Error(`날짜 형식을 인식할 수 없습니다: ${dateStr}`);
  }

  /**
   * 숫자 파싱
   */
  _parseNumber(str) {
    if (!str) return 0;

    // 따옴표, 쉼표, % 기호 제거
    let cleaned = str.replace(/[",\s%]/g, '');

    const num = parseFloat(cleaned);

    if (isNaN(num)) {
      throw new Error(`숫자로 변환할 수 없습니다: ${str}`);
    }

    return num;
  }

  /**
   * 데이터 품질 검증
   */
  validate(data) {
    const issues = [];

    // 1. 데이터 개수 확인
    if (data.length < 20) {
      issues.push({
        type: 'warning',
        message: `데이터가 ${data.length}개로 적습니다. 최소 20개 이상 권장합니다.`
      });
    }

    // 2. 이상치 탐지 (가격 급등락)
    for (let i = 1; i < data.length; i++) {
      const prevClose = data[i - 1].close;
      const currentClose = data[i].close;
      const changePercent = ((currentClose - prevClose) / prevClose) * 100;

      if (Math.abs(changePercent) > 30) {
        issues.push({
          type: 'warning',
          message: `${data[i].date}: 전일 대비 ${changePercent.toFixed(2)}% 급변동`,
          date: data[i].date
        });
      }
    }

    // 3. 결측치 확인 (거래량 0)
    const zeroVolumeCount = data.filter(d => d.volume === 0).length;
    if (zeroVolumeCount > 0) {
      issues.push({
        type: 'info',
        message: `거래량이 0인 날이 ${zeroVolumeCount}개 있습니다.`
      });
    }

    // 4. 날짜 연속성 확인
    const dateGaps = this._findDateGaps(data);
    if (dateGaps.length > 10) {
      issues.push({
        type: 'info',
        message: `날짜 간격이 ${dateGaps.length}군데 있습니다. (주말/공휴일 제외)`
      });
    }

    return {
      is_valid: issues.filter(i => i.type === 'error').length === 0,
      issues: issues,
      statistics: this._calculateStatistics(data)
    };
  }

  /**
   * 날짜 간격 찾기
   */
  _findDateGaps(data) {
    const gaps = [];

    for (let i = 1; i < data.length; i++) {
      const prevDate = new Date(data[i - 1].date);
      const currentDate = new Date(data[i].date);

      const daysDiff = Math.floor((currentDate - prevDate) / (1000 * 60 * 60 * 24));

      // 3일 이상 간격 (주말 제외)
      if (daysDiff > 3) {
        gaps.push({
          from: data[i - 1].date,
          to: data[i].date,
          days: daysDiff
        });
      }
    }

    return gaps;
  }

  /**
   * 통계 계산
   */
  _calculateStatistics(data) {
    const closes = data.map(d => d.close);
    const volumes = data.map(d => d.volume);

    const maxPrice = Math.max(...closes);
    const minPrice = Math.min(...closes);
    const avgPrice = closes.reduce((a, b) => a + b, 0) / closes.length;
    const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;

    const firstPrice = data[0].close;
    const lastPrice = data[data.length - 1].close;
    const totalReturn = ((lastPrice - firstPrice) / firstPrice) * 100;

    return {
      max_price: Math.round(maxPrice),
      min_price: Math.round(minPrice),
      avg_price: Math.round(avgPrice),
      avg_volume: Math.round(avgVolume),
      first_price: Math.round(firstPrice),
      last_price: Math.round(lastPrice),
      total_return_percent: parseFloat(totalReturn.toFixed(2)),
      price_range_percent: parseFloat(((maxPrice - minPrice) / minPrice * 100).toFixed(2))
    };
  }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CSVParser;
}
