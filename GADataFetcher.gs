/**
 * Google Analytics Data API クライアント
 * GA4からデータを取得します
 */

class GADataFetcher {
  constructor() {
    this.propertyId = CONFIG.GA4_PROPERTY_ID;
    this.serviceAccountKey = getServiceAccountKey();
  }

  /**
   * GA4からデータを取得
   */
  fetchData() {
    Logger.log('GA4からデータ取得を開始します...');

    const accessToken = this.getAccessToken();
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - CONFIG.DATA_PERIOD_DAYS);

    const reportData = this.runReport(accessToken, startDate, endDate);

    Logger.log(`GA4から${reportData.length}件のデータを取得しました`);

    return {
      data: reportData,
      startDate: startDate.toLocaleDateString('ja-JP'),
      endDate: endDate.toLocaleDateString('ja-JP')
    };
  }

  /**
   * アクセストークンを取得
   */
  getAccessToken() {
    const url = 'https://oauth2.googleapis.com/token';

    const jwtHeader = {
      alg: 'RS256',
      typ: 'JWT'
    };

    const now = Math.floor(Date.now() / 1000);
    const jwtClaimSet = {
      iss: this.serviceAccountKey.client_email,
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
      aud: url,
      exp: now + 3600,
      iat: now
    };

    const jwtHeaderEncoded = Utilities.base64EncodeWebSafe(JSON.stringify(jwtHeader));
    const jwtClaimSetEncoded = Utilities.base64EncodeWebSafe(JSON.stringify(jwtClaimSet));

    const signatureInput = jwtHeaderEncoded + '.' + jwtClaimSetEncoded;
    const signature = Utilities.computeRsaSha256Signature(
      signatureInput,
      this.serviceAccountKey.private_key
    );
    const signatureEncoded = Utilities.base64EncodeWebSafe(signature);

    const jwt = signatureInput + '.' + signatureEncoded;

    const payload = {
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    };

    const options = {
      method: 'post',
      payload: payload,
      muteHttpExceptions: true
    };

    const response = UrlFetchApp.fetch(url, options);
    const result = JSON.parse(response.getContentText());

    if (result.error) {
      throw new Error('アクセストークンの取得に失敗しました: ' + result.error_description);
    }

    return result.access_token;
  }

  /**
   * GA4 Data APIでレポートを実行
   */
  runReport(accessToken, startDate, endDate) {
    const url = `https://analyticsdata.googleapis.com/v1beta/properties/${this.propertyId}:runReport`;

    const requestBody = {
      dateRanges: [
        {
          startDate: this.formatDate(startDate),
          endDate: this.formatDate(endDate)
        }
      ],
      dimensions: [
        { name: 'pagePath' },
        { name: 'pageTitle' }
      ],
      metrics: [
        { name: 'activeUsers' },
        { name: 'screenPageViews' },
        { name: 'averageSessionDuration' }
      ],
      orderBys: [
        {
          metric: {
            metricName: 'activeUsers'
          },
          desc: true
        }
      ],
      limit: 1000
    };

    const options = {
      method: 'post',
      headers: {
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify(requestBody),
      muteHttpExceptions: true
    };

    const response = UrlFetchApp.fetch(url, options);
    const result = JSON.parse(response.getContentText());

    if (result.error) {
      Logger.log('GA4 APIエラー: ' + JSON.stringify(result.error));
      throw new Error('GA4データの取得に失敗しました: ' + result.error.message);
    }

    // データを整形
    const rows = result.rows || [];
    const data = rows.map(row => ({
      pagePath: row.dimensionValues[0].value,
      pageTitle: row.dimensionValues[1].value,
      activeUsers: parseInt(row.metricValues[0].value) || 0,
      screenPageViews: parseInt(row.metricValues[1].value) || 0,
      averageSessionDuration: parseFloat(row.metricValues[2].value) || 0
    }));

    return data;
  }

  /**
   * 日付をYYYY-MM-DD形式にフォーマット
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
