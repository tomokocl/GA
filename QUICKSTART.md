# クイックスタートガイド

5ステップで始められます！

## ステップ1: Google Sheetsを作成

1. [Google Sheets](https://sheets.google.com/)で新規作成
2. 名前をつける（例：「GA4分析ダッシュボード」）

## ステップ2: Apps Scriptにコードをコピー

1. Google Sheetsで「拡張機能」→「Apps Script」
2. デフォルトの「コード.gs」の中身を削除
3. このリポジトリの`Code.gs`の内容をコピー&ペースト
4. 「+」ボタンで新しいスクリプトファイルを追加（4つ）：
   - `Config.gs` → 内容をコピー&ペースト
   - `GADataFetcher.gs` → 内容をコピー&ペースト
   - `GeminiAnalyzer.gs` → 内容をコピー&ペースト
   - `SheetManager.gs` → 内容をコピー&ペースト
5. 保存（Ctrl+S）

## ステップ3: Google Cloud Projectを設定

### 3-1. プロジェクト作成

1. [Google Cloud Console](https://console.cloud.google.com/)
2. 新しいプロジェクト作成（名前は任意）

### 3-2. APIを有効化

**Google Analytics Data API:**
1. 「APIとサービス」→「ライブラリ」
2. 検索：「Google Analytics Data API」
3. 「有効にする」

**Gemini API:**
1. [Google AI Studio](https://aistudio.google.com/)
2. 「Get API Key」→ APIキーをコピー

### 3-3. サービスアカウント作成

1. Cloud Consoleで「APIとサービス」→「認証情報」
2. 「認証情報を作成」→「サービスアカウント」
3. 名前：`ga4-reader`（任意）→ 作成
4. 作成したアカウント→「キー」タブ→「鍵を追加」→「JSON」
5. JSONファイルがダウンロードされる

### 3-4. GA4に権限付与

1. [Google Analytics](https://analytics.google.com/)
2. 管理→プロパティアクセス管理
3. 「+」→「ユーザーを追加」
4. メールアドレス：サービスアカウントのメール（JSONの`client_email`）
5. 役割：「閲覧者」→ 追加

## ステップ4: Apps Scriptに設定を入力

### 4-1. Config.gsを編集

```javascript
const CONFIG = {
  GA4_PROPERTY_ID: '507395772',  // ← あなたのGA4プロパティID
  GEMINI_API_KEY: 'YOUR_KEY_HERE',  // ← Google AI StudioのAPIキー
  // ...
};
```

### 4-2. サービスアカウントキーを設定

1. Apps Scriptエディタで「プロジェクトの設定」（歯車アイコン）
2. 「スクリプト プロパティ」→「スクリプト プロパティを追加」
3. プロパティ：`SERVICE_ACCOUNT_KEY`
4. 値：ダウンロードしたJSONファイルの**中身全部**をコピペ
5. 保存

### 4-3. GCPプロジェクトを紐付け

1. Apps Scriptエディタで「プロジェクトの設定」
2. 「Google Cloud Platform（GCP）プロジェクト」→「プロジェクトを変更」
3. GCPのプロジェクト番号を入力（12桁の数字）
   - Cloud Consoleのダッシュボードで確認できます
4. 保存

## ステップ5: 実行！

1. Apps Scriptで`Code.gs`を開く
2. 関数選択で「setupSheets」を選択
3. 「実行」→ 権限の許可
4. シートが自動作成される ✅
5. 次に「fetchAndAnalyze」を選択
6. 「実行」→ データ取得・分析開始
7. 完了！シートを確認してください 🎉

## 自動実行の設定（オプション）

1. Apps Scriptで時計アイコン「トリガー」
2. 「トリガーを追加」
3. 設定：
   - 実行する関数：`fetchAndAnalyze`
   - イベント：`時間主導型`
   - タイマー：`週ベース`
   - 曜日・時刻を選択
4. 保存

2週間に1回にするには、月2回（1日と15日など）のトリガーを設定してください。

---

## トラブルシューティング

### エラーが出た場合

1. Apps Scriptで「testConfig」を実行してみる
2. 「表示」→「ログ」でエラー内容を確認
3. README.mdの「トラブルシューティング」を確認

### よくあるエラー

- **Access denied** → GA4でサービスアカウントに権限付与されているか確認
- **API key not valid** → Gemini APIキーが正しいか確認
- **データが取得できない** → GA4プロパティIDが正しいか確認

---

困ったら[README.md](./README.md)の詳細版を見てください！
