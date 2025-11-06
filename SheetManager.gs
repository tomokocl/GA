/**
 * シート管理クラス
 * シートの作成、取得、データ書き込みを担当
 */

class SheetManager {
  constructor() {
    this.spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  }

  /**
   * 全シートのセットアップ
   */
  setupAllSheets() {
    Logger.log('シートのセットアップを開始します...');

    // 各シートを作成
    this.setupRawDataSheet();
    this.setupDashboardSheet();
    this.setupRankingSheet();
    this.setupAIProposalSheet();
    this.setupFinalReportSheet();

    Logger.log('全シートのセットアップが完了しました');
  }

  /**
   * RAWデータシートのセットアップ
   */
  setupRawDataSheet() {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.RAW_DATA);

    // ヘッダー行を設定
    const headers = [
      '取得日',
      'ページパス',
      'ページタイトル',
      'ユニークユーザー数',
      'ページビュー数',
      '平均滞在時間（秒）',
      '平均滞在時間（表示用）'
    ];

    sheet.clear();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    // ヘッダーの書式設定
    this.formatHeaderRow(sheet, headers.length);

    Logger.log('RAWデータシートを作成しました');
  }

  /**
   * ダッシュボードシートのセットアップ
   */
  setupDashboardSheet() {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.DASHBOARD);
    sheet.clear();

    // タイトル
    sheet.getRange('A1').setValue('📊 GA4 分析ダッシュボード');
    sheet.getRange('A1').setFontSize(16).setFontWeight('bold');

    // サマリーセクション
    sheet.getRange('A3').setValue('【サマリー】');
    sheet.getRange('A3').setFontWeight('bold');

    const summaryLabels = [
      ['分析期間:', ''],
      ['総ユニークユーザー数:', ''],
      ['総ページビュー数:', ''],
      ['平均滞在時間:', ''],
      ['記事数:', '']
    ];
    sheet.getRange('A4:B8').setValues(summaryLabels);
    sheet.getRange('A4:A8').setFontWeight('bold');

    // グラフ用のスペース
    sheet.getRange('A10').setValue('【人気記事TOP10】');
    sheet.getRange('A10').setFontWeight('bold');
    sheet.getRange('A11').setValue('※詳細は「人気記事ランキング」シートを参照');

    // 列幅調整
    sheet.setColumnWidth(1, 200);
    sheet.setColumnWidth(2, 200);

    Logger.log('ダッシュボードシートを作成しました');
  }

  /**
   * 人気記事ランキングシートのセットアップ
   */
  setupRankingSheet() {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.RANKING);

    const headers = [
      '順位',
      'ページパス',
      'ページタイトル',
      'ユニークユーザー数',
      'ページビュー数',
      '平均滞在時間',
      '前回順位',
      '変動'
    ];

    sheet.clear();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    this.formatHeaderRow(sheet, headers.length);

    // 列幅調整
    sheet.setColumnWidth(1, 50);   // 順位
    sheet.setColumnWidth(2, 300);  // パス
    sheet.setColumnWidth(3, 300);  // タイトル
    sheet.setColumnWidth(4, 120);  // UU
    sheet.setColumnWidth(5, 120);  // PV
    sheet.setColumnWidth(6, 120);  // 滞在時間
    sheet.setColumnWidth(7, 80);   // 前回順位
    sheet.setColumnWidth(8, 80);   // 変動

    Logger.log('人気記事ランキングシートを作成しました');
  }

  /**
   * AI改善提案シートのセットアップ
   */
  setupAIProposalSheet() {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.AI_PROPOSAL);
    sheet.clear();

    // 説明
    sheet.getRange('A1').setValue('🤖 AI改善提案（Gemini自動生成）');
    sheet.getRange('A1').setFontSize(14).setFontWeight('bold');

    sheet.getRange('A2').setValue('このシートはGemini AIが自動生成した分析と改善提案です。誰でも閲覧できます。');
    sheet.getRange('A2').setFontSize(10).setFontColor('#666666');

    sheet.getRange('A4').setValue('最終更新: ' + new Date().toLocaleString('ja-JP'));
    sheet.getRange('A4').setFontSize(10).setFontColor('#999999');

    sheet.getRange('A6').setValue('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    sheet.getRange('A7').setValue('【ここにAI分析結果が表示されます】');
    sheet.getRange('A8').setValue('初回実行後、自動的に内容が生成されます。');
    sheet.getRange('A8').setFontColor('#999999');

    // 列幅調整
    sheet.setColumnWidth(1, 800);

    Logger.log('AI改善提案シートを作成しました');
  }

  /**
   * 最終レポートシートのセットアップ
   */
  setupFinalReportSheet() {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.FINAL_REPORT);
    sheet.clear();

    sheet.getRange('A1').setValue('✅ 最終レポート');
    sheet.getRange('A1').setFontSize(14).setFontWeight('bold');

    sheet.getRange('A2').setValue('AI改善提案を確認後、ここに正式なレポートを記入してください。');
    sheet.getRange('A2').setFontSize(10).setFontColor('#666666');

    sheet.getRange('A4').setValue('【実施するアクション】');
    sheet.getRange('A4').setFontWeight('bold');

    sheet.getRange('A6').setValue('□ ');
    sheet.getRange('A7').setValue('□ ');
    sheet.getRange('A8').setValue('□ ');

    // 列幅調整
    sheet.setColumnWidth(1, 800);

    Logger.log('最終レポートシートを作成しました');
  }

  /**
   * シートを取得または作成
   */
  getOrCreateSheet(sheetName) {
    let sheet = this.spreadsheet.getSheetByName(sheetName);
    if (!sheet) {
      sheet = this.spreadsheet.insertSheet(sheetName);
    }
    return sheet;
  }

  /**
   * ヘッダー行の書式設定
   */
  formatHeaderRow(sheet, columnCount) {
    const headerRange = sheet.getRange(1, 1, 1, columnCount);
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    headerRange.setHorizontalAlignment('center');
  }

  /**
   * RAWデータを書き込み
   */
  writeRawData(data) {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.RAW_DATA);

    // 既存データをクリア（ヘッダーは残す）
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, 7).clear();
    }

    // データを書き込み
    if (data.length > 0) {
      const now = new Date().toLocaleDateString('ja-JP');
      const rows = data.map(row => [
        now,
        row.pagePath,
        row.pageTitle,
        row.activeUsers,
        row.screenPageViews,
        row.averageSessionDuration,
        this.formatDuration(row.averageSessionDuration)
      ]);

      sheet.getRange(2, 1, rows.length, 7).setValues(rows);

      Logger.log(`RAWデータを${rows.length}件書き込みました`);
    }
  }

  /**
   * ダッシュボードを更新
   */
  updateDashboard(data, startDate, endDate) {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.DASHBOARD);

    // サマリー計算
    const totalUsers = data.reduce((sum, row) => sum + row.activeUsers, 0);
    const totalViews = data.reduce((sum, row) => sum + row.screenPageViews, 0);
    const avgDuration = data.length > 0
      ? data.reduce((sum, row) => sum + row.averageSessionDuration, 0) / data.length
      : 0;

    // サマリー更新
    sheet.getRange('B4').setValue(`${startDate} 〜 ${endDate}`);
    sheet.getRange('B5').setValue(totalUsers.toLocaleString());
    sheet.getRange('B6').setValue(totalViews.toLocaleString());
    sheet.getRange('B7').setValue(this.formatDuration(avgDuration));
    sheet.getRange('B8').setValue(data.length);

    // TOP10を表示
    const top10 = data.slice(0, 10);
    const top10Data = top10.map((row, index) => [
      `${index + 1}位`,
      row.pageTitle,
      row.activeUsers,
      row.screenPageViews,
      this.formatDuration(row.averageSessionDuration)
    ]);

    sheet.getRange('A12:E12').setValues([['順位', 'タイトル', 'UU', 'PV', '滞在時間']]);
    sheet.getRange('A12:E12').setFontWeight('bold').setBackground('#f3f3f3');

    if (top10Data.length > 0) {
      sheet.getRange(13, 1, top10Data.length, 5).setValues(top10Data);
    }

    Logger.log('ダッシュボードを更新しました');
  }

  /**
   * ランキングシートを更新
   */
  updateRanking(data) {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.RANKING);

    // 既存データをクリア（ヘッダーは残す）
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, 8).clear();
    }

    // ランキングデータを作成
    const rankingData = data.slice(0, CONFIG.RANKING_COUNT).map((row, index) => [
      index + 1,
      row.pagePath,
      row.pageTitle,
      row.activeUsers,
      row.screenPageViews,
      this.formatDuration(row.averageSessionDuration),
      '', // 前回順位（今後実装）
      ''  // 変動（今後実装）
    ]);

    if (rankingData.length > 0) {
      sheet.getRange(2, 1, rankingData.length, 8).setValues(rankingData);
    }

    Logger.log(`ランキングを${rankingData.length}件更新しました`);
  }

  /**
   * AI改善提案を書き込み
   */
  writeAIProposal(proposalText) {
    const sheet = this.getOrCreateSheet(CONFIG.SHEET_NAMES.AI_PROPOSAL);
    sheet.clear();

    // ヘッダー
    sheet.getRange('A1').setValue('🤖 AI改善提案（Gemini自動生成）');
    sheet.getRange('A1').setFontSize(14).setFontWeight('bold');

    sheet.getRange('A2').setValue('このシートはGemini AIが自動生成した分析と改善提案です。誰でも閲覧できます。');
    sheet.getRange('A2').setFontSize(10).setFontColor('#666666');

    sheet.getRange('A4').setValue('最終更新: ' + new Date().toLocaleString('ja-JP'));
    sheet.getRange('A4').setFontSize(10).setFontColor('#999999');

    // AI提案内容を書き込み
    const lines = proposalText.split('\n');
    lines.forEach((line, index) => {
      sheet.getRange(6 + index, 1).setValue(line);
    });

    // 列幅調整
    sheet.setColumnWidth(1, 800);

    // テキストを折り返し
    sheet.getRange(6, 1, lines.length, 1).setWrap(true);

    Logger.log('AI改善提案を書き込みました');
  }

  /**
   * 秒数を「分:秒」形式に変換
   */
  formatDuration(seconds) {
    if (!seconds || seconds === 0) return '0:00';

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }
}
