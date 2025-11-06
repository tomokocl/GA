/**
 * 設定ファイル
 * ここで各種パラメータを設定します
 */

const CONFIG = {
  // GA4プロパティID
  GA4_PROPERTY_ID: '507395772',

  // Gemini API Key（Google AI Studioで取得）
  // https://aistudio.google.com/
  GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE',

  // データ取得期間（日数）
  DATA_PERIOD_DAYS: 14,

  // ランキング表示件数
  RANKING_COUNT: 20,

  // AI分析対象の記事数
  AI_ANALYSIS_COUNT: 5,

  // シート名
  SHEET_NAMES: {
    RAW_DATA: 'RAWデータ',
    DASHBOARD: 'ダッシュボード',
    RANKING: '人気記事ランキング',
    AI_PROPOSAL: 'AI改善提案',
    FINAL_REPORT: '最終レポート'
  }
};

/**
 * サービスアカウントキーを取得
 * スクリプトプロパティから取得します
 */
function getServiceAccountKey() {
  const key = PropertiesService.getScriptProperties().getProperty('SERVICE_ACCOUNT_KEY');
  if (!key) {
    throw new Error('サービスアカウントキーが設定されていません。README.mdの手順に従って設定してください。');
  }
  return JSON.parse(key);
}
