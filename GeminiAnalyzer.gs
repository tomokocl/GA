/**
 * Gemini AI 分析クラス
 * Gemini APIを使って分析と改善提案を生成
 */

class GeminiAnalyzer {
  constructor() {
    this.apiKey = CONFIG.GEMINI_API_KEY;
    this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
  }

  /**
   * データを分析して改善提案を生成
   */
  analyzeAndPropose(data, startDate, endDate) {
    Logger.log('Gemini AIで分析を開始します...');

    if (this.apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      Logger.log('Gemini APIキーが設定されていません。スキップします。');
      return this.getPlaceholderProposal(data, startDate, endDate);
    }

    // 分析対象のTOP記事を抽出
    const topArticles = data.slice(0, CONFIG.AI_ANALYSIS_COUNT);

    // プロンプトを作成
    const prompt = this.createAnalysisPrompt(topArticles, startDate, endDate);

    try {
      // Gemini APIを呼び出し
      const response = this.callGeminiAPI(prompt);
      Logger.log('Gemini AIによる分析が完了しました');
      return response;
    } catch (error) {
      Logger.log('Gemini API呼び出しエラー: ' + error.message);
      // エラー時はプレースホルダーを返す
      return this.getPlaceholderProposal(data, startDate, endDate);
    }
  }

  /**
   * 分析用プロンプトを作成
   */
  createAnalysisPrompt(topArticles, startDate, endDate) {
    let articlesInfo = '';

    topArticles.forEach((article, index) => {
      articlesInfo += `
${index + 1}. ${article.pageTitle}
   - URL: ${article.pagePath}
   - ユニークユーザー数: ${article.activeUsers}
   - ページビュー数: ${article.screenPageViews}
   - 平均滞在時間: ${Math.floor(article.averageSessionDuration / 60)}分${Math.floor(article.averageSessionDuration % 60)}秒
`;
    });

    const prompt = `
あなたはWebコンテンツ分析とマーケティング戦略の専門家です。
以下のGoogle Analyticsデータを分析し、改善提案を作成してください。

【分析期間】
${startDate} 〜 ${endDate}

【人気記事TOP${CONFIG.AI_ANALYSIS_COUNT}】
${articlesInfo}

【分析の視点】
1. 各記事のタイトルやURLから、ユーザーが「何をしたいのか（目的）」を推測してください
2. その目的に基づいて、ウェビナーや次のコンテンツ企画案を提案してください
3. データから読み取れるトレンドや傾向を指摘してください
4. 具体的な改善提案を優先度付きで提示してください

【出力形式】
以下の形式で出力してください：

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 分析期間：${startDate} - ${endDate}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【人気記事TOP${CONFIG.AI_ANALYSIS_COUNT}】

（各記事について以下の形式で）
1. [記事タイトル]（UU: xxx, PV: xxx, 滞在: x分xx秒）
   🎯 推測される目的：
   - [目的1]
   - [目的2]
   - [目的3]

   💡 ウェビナー案：
   - [ウェビナータイトル案1]
   - [ウェビナータイトル案2]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
【注目トレンド】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

（データから読み取れるトレンドや傾向を箇条書きで）
📈 [トレンド1]
📈 [トレンド2]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
【改善提案】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ 優先度高：
- [提案1]
- [提案2]

✅ 優先度中：
- [提案3]
- [提案4]

⚠️ 要改善：
- [改善が必要な点1]
- [改善が必要な点2]

【重要】
- 各記事の目的は、ユーザーの視点で「〇〇したい」という形で推測してください
- ウェビナー案は具体的で魅力的なタイトルにしてください
- 改善提案は実行可能で具体的なものにしてください
`;

    return prompt;
  }

  /**
   * Gemini APIを呼び出し
   */
  callGeminiAPI(prompt) {
    const url = `${this.apiUrl}?key=${this.apiKey}`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048
      }
    };

    const options = {
      method: 'post',
      headers: {
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify(requestBody),
      muteHttpExceptions: true
    };

    const response = UrlFetchApp.fetch(url, options);
    const result = JSON.parse(response.getContentText());

    if (result.error) {
      throw new Error('Gemini API エラー: ' + result.error.message);
    }

    if (!result.candidates || result.candidates.length === 0) {
      throw new Error('Gemini APIから応答がありませんでした');
    }

    const generatedText = result.candidates[0].content.parts[0].text;
    return generatedText;
  }

  /**
   * プレースホルダー提案を生成（API未設定時やエラー時）
   */
  getPlaceholderProposal(data, startDate, endDate) {
    const topArticles = data.slice(0, CONFIG.AI_ANALYSIS_COUNT);

    let proposal = `━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 分析期間：${startDate} - ${endDate}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【人気記事TOP${CONFIG.AI_ANALYSIS_COUNT}】

`;

    topArticles.forEach((article, index) => {
      const minutes = Math.floor(article.averageSessionDuration / 60);
      const seconds = Math.floor(article.averageSessionDuration % 60);

      proposal += `${index + 1}. ${article.pageTitle}（UU: ${article.activeUsers}, PV: ${article.screenPageViews}, 滞在: ${minutes}分${seconds}秒）
   🎯 推測される目的：
   - （Gemini APIキーを設定すると自動生成されます）

   💡 ウェビナー案：
   - （Gemini APIキーを設定すると自動生成されます）

`;
    });

    proposal += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━
【注目トレンド】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Gemini APIキーを設定すると、AIによる自動分析が表示されます。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
【改善提案】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Gemini APIキーを設定すると、AIによる改善提案が表示されます。

【Gemini APIキーの設定方法】
1. https://aistudio.google.com/ にアクセス
2. 「Get API Key」をクリック
3. APIキーを取得
4. Config.gs の GEMINI_API_KEY に設定
`;

    return proposal;
  }
}
