/**
 * Google Analytics 4 自動分析ダッシュボード
 * メインスクリプト
 *
 * 【初回セットアップ】
 * 1. setupSheets() を実行してシートを作成
 * 2. fetchAndAnalyze() を実行してデータ取得・分析
 *
 * 【定期実行】
 * トリガーで fetchAndAnalyze() を2週間に1回実行
 */

/**
 * シートのセットアップ（初回のみ実行）
 * 必要な5つのシートを自動作成します
 */
function setupSheets() {
  try {
    Logger.log('=== シートセットアップ開始 ===');

    const sheetManager = new SheetManager();
    sheetManager.setupAllSheets();

    Logger.log('=== シートセットアップ完了 ===');

    SpreadsheetApp.getUi().alert(
      '✅ セットアップ完了',
      'シートの作成が完了しました。\n\n次に「fetchAndAnalyze」を実行してデータを取得してください。',
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  } catch (error) {
    Logger.log('エラー: ' + error.message);
    Logger.log(error.stack);

    SpreadsheetApp.getUi().alert(
      '❌ エラー',
      'エラーが発生しました:\n' + error.message,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  }
}

/**
 * データ取得と分析を実行（メイン処理）
 * トリガーで定期実行する関数
 */
function fetchAndAnalyze() {
  try {
    Logger.log('=== データ取得・分析開始 ===');

    // 1. GA4からデータ取得
    Logger.log('【ステップ1】GA4データ取得');
    const gaFetcher = new GADataFetcher();
    const result = gaFetcher.fetchData();

    if (!result.data || result.data.length === 0) {
      Logger.log('警告: GA4からデータが取得できませんでした');
      throw new Error('GA4からデータが取得できませんでした。\n\n以下を確認してください：\n1. GA4プロパティIDが正しいか\n2. サービスアカウントに権限が付与されているか\n3. GA4にデータが蓄積されているか');
    }

    // 2. シートマネージャー初期化
    const sheetManager = new SheetManager();

    // 3. RAWデータを書き込み
    Logger.log('【ステップ2】RAWデータ書き込み');
    sheetManager.writeRawData(result.data);

    // 4. ダッシュボード更新
    Logger.log('【ステップ3】ダッシュボード更新');
    sheetManager.updateDashboard(result.data, result.startDate, result.endDate);

    // 5. ランキング更新
    Logger.log('【ステップ4】ランキング更新');
    sheetManager.updateRanking(result.data);

    // 6. Gemini AIで分析
    Logger.log('【ステップ5】AI分析実行');
    const geminiAnalyzer = new GeminiAnalyzer();
    const proposal = geminiAnalyzer.analyzeAndPropose(
      result.data,
      result.startDate,
      result.endDate
    );

    // 7. AI改善提案を書き込み
    Logger.log('【ステップ6】AI改善提案書き込み');
    sheetManager.writeAIProposal(proposal);

    Logger.log('=== データ取得・分析完了 ===');

    // 完了通知（手動実行時のみ）
    try {
      SpreadsheetApp.getUi().alert(
        '✅ 完了',
        `データ取得と分析が完了しました。\n\n取得件数: ${result.data.length}件\n期間: ${result.startDate} 〜 ${result.endDate}\n\n各シートを確認してください。`,
        SpreadsheetApp.getUi().ButtonSet.OK
      );
    } catch (e) {
      // トリガー実行時はUIが使えないのでスキップ
      Logger.log('トリガー実行のため、完了通知をスキップしました');
    }

  } catch (error) {
    Logger.log('エラー: ' + error.message);
    Logger.log(error.stack);

    // エラー通知（手動実行時のみ）
    try {
      SpreadsheetApp.getUi().alert(
        '❌ エラー',
        'エラーが発生しました:\n\n' + error.message + '\n\n詳細はログを確認してください。',
        SpreadsheetApp.getUi().ButtonSet.OK
      );
    } catch (e) {
      // トリガー実行時はUIが使えないのでスキップ
      Logger.log('トリガー実行のため、エラー通知をスキップしました');
    }

    // エラーをメール通知（オプション）
    sendErrorNotification(error);
  }
}

/**
 * エラー通知をメール送信（オプション）
 */
function sendErrorNotification(error) {
  try {
    const email = Session.getActiveUser().getEmail();
    if (email) {
      MailApp.sendEmail({
        to: email,
        subject: '【GA4分析】エラー通知',
        body: `GA4自動分析でエラーが発生しました。\n\nエラー内容:\n${error.message}\n\nスタックトレース:\n${error.stack}`
      });
      Logger.log('エラー通知メールを送信しました: ' + email);
    }
  } catch (e) {
    Logger.log('メール送信失敗: ' + e.message);
  }
}

/**
 * 設定テスト（デバッグ用）
 * 設定が正しいか確認します
 */
function testConfig() {
  Logger.log('=== 設定テスト ===');

  // 1. GA4プロパティID
  Logger.log('GA4 プロパティID: ' + CONFIG.GA4_PROPERTY_ID);

  // 2. サービスアカウントキー
  try {
    const key = getServiceAccountKey();
    Logger.log('✅ サービスアカウントキー: 設定済み');
    Logger.log('   Email: ' + key.client_email);
  } catch (e) {
    Logger.log('❌ サービスアカウントキー: 未設定');
  }

  // 3. Gemini APIキー
  if (CONFIG.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    Logger.log('⚠️ Gemini APIキー: 未設定（AI分析は動作しません）');
  } else {
    Logger.log('✅ Gemini APIキー: 設定済み');
  }

  // 4. その他の設定
  Logger.log('データ取得期間: ' + CONFIG.DATA_PERIOD_DAYS + '日');
  Logger.log('ランキング件数: ' + CONFIG.RANKING_COUNT + '件');
  Logger.log('AI分析対象: ' + CONFIG.AI_ANALYSIS_COUNT + '件');

  Logger.log('=== 設定テスト完了 ===');

  SpreadsheetApp.getUi().alert(
    '設定確認',
    '設定内容をログに出力しました。\n\n「表示」→「ログ」でログを確認してください。',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

/**
 * メニューを追加（スプレッドシート起動時）
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('📊 GA4分析')
    .addItem('🔧 初期セットアップ', 'setupSheets')
    .addItem('▶️ データ取得・分析実行', 'fetchAndAnalyze')
    .addSeparator()
    .addItem('⚙️ 設定テスト', 'testConfig')
    .addToUi();
}
