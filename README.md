# Google Analytics 4 自動分析ダッシュボード

Google Analytics 4のデータを自動取得し、Gemini AIで分析・改善提案を生成するシステムです。

## 📋 機能

- GA4から以下のデータを2週間ごとに自動取得
  - ユニークユーザー数
  - ページビュー数
  - 平均滞在時間
- Gemini AIによる自動分析
  - 人気記事の目的推測
  - ウェビナー企画案の生成
  - 改善提案の自動作成
- 5つのシートで構成されたダッシュボード
  - RAWデータ
  - ダッシュボード
  - 人気記事ランキング
  - AI改善提案
  - 最終レポート

## 🚀 セットアップ手順

### 1. Google Sheetsの作成

1. 新しいGoogle Sheetsを作成
2. 適当な名前をつける（例：「GA4分析ダッシュボード」）

### 2. Apps Scriptエディタを開く

1. Google Sheetsで「拡張機能」→「Apps Script」をクリック
2. エディタが開きます

### 3. コードをコピー

このリポジトリの以下のファイルを、Apps Scriptエディタにコピーします：

1. `Code.gs` → デフォルトの「コード.gs」を置き換え
2. 左側の「ファイル」の「+」ボタンで新規スクリプトを追加
   - `Config.gs`
   - `GADataFetcher.gs`
   - `GeminiAnalyzer.gs`
   - `SheetManager.gs`

### 4. Google Cloud Projectの設定

#### 4-1. プロジェクトの作成

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 左上のプロジェクト選択 → 「新しいプロジェクト」
3. プロジェクト名：「GA4 Analytics Dashboard」（任意）
4. 「作成」をクリック

#### 4-2. APIの有効化

**Google Analytics Data API v1の有効化:**
1. Google Cloud Consoleで「APIとサービス」→「ライブラリ」
2. 検索バーで「Google Analytics Data API」を検索
3. 「Google Analytics Data API」をクリック
4. 「有効にする」をクリック

**Gemini APIの有効化:**
1. [Google AI Studio](https://aistudio.google.com/)にアクセス
2. 「Get API Key」をクリック
3. 「Create API key in new project」または既存プロジェクトを選択
4. APIキーをコピーして保管

#### 4-3. サービスアカウントの作成（GA4アクセス用）

1. Google Cloud Consoleで「APIとサービス」→「認証情報」
2. 「認証情報を作成」→「サービスアカウント」
3. サービスアカウント名：「ga4-reader」（任意）
4. 「作成して続行」
5. ロール：何も設定せずに「続行」→「完了」
6. 作成したサービスアカウントをクリック
7. 「キー」タブ → 「鍵を追加」→「新しい鍵を作成」
8. 「JSON」を選択 → 「作成」
9. JSONファイルがダウンロードされます（保管してください）

#### 4-4. GA4でサービスアカウントに権限付与

1. [Google Analytics](https://analytics.google.com/)にアクセス
2. 管理（左下の歯車アイコン）→「プロパティアクセス管理」
3. 右上の「+」→「ユーザーを追加」
4. メールアドレス：サービスアカウントのメールアドレス
   - 形式：`ga4-reader@プロジェクトID.iam.gserviceaccount.com`
   - JSONファイルの`client_email`に記載されています
5. 役割：「閲覧者」を選択
6. 「追加」をクリック

### 5. Apps Scriptの設定

#### 5-1. Config.gsの編集

`Config.gs`を開き、以下を設定：

```javascript
const CONFIG = {
  // GA4プロパティID
  GA4_PROPERTY_ID: '507395772',

  // Gemini API Key（Google AI Studioで取得）
  GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE',

  // データ取得期間（日数）
  DATA_PERIOD_DAYS: 14,

  // ランキング表示件数
  RANKING_COUNT: 20,

  // AI分析対象の記事数
  AI_ANALYSIS_COUNT: 5
};
```

#### 5-2. サービスアカウントキーの設定

1. Apps Scriptエディタで「プロジェクトの設定」（左側の歯車アイコン）
2. 「スクリプト プロパティ」セクション
3. 「スクリプト プロパティを追加」をクリック
4. プロパティ：`SERVICE_ACCOUNT_KEY`
5. 値：ダウンロードしたJSONファイルの中身を**全部コピペ**
6. 「スクリプト プロパティを保存」

#### 5-3. Google Cloud Projectの紐付け

1. Apps Scriptエディタで「プロジェクトの設定」
2. 「Google Cloud Platform（GCP）プロジェクト」セクション
3. 「プロジェクトを変更」をクリック
4. GCPのプロジェクト番号を入力
   - プロジェクト番号は、Google Cloud Consoleのダッシュボードで確認できます
   - 例：`123456789012`（12桁の数字）
5. 「プロジェクトを設定」

### 6. 初回実行

1. Apps Scriptエディタで`Code.gs`を開く
2. 関数選択で「setupSheets」を選択
3. 「実行」をクリック
4. 権限の確認ダイアログが表示されたら：
   - 「権限を確認」
   - アカウントを選択
   - 「詳細」→「（プロジェクト名）に移動」
   - 「許可」

5. シートが自動生成されます

6. 次に「fetchAndAnalyze」を選択して実行
   - データ取得と分析が開始されます
   - 初回は数分かかる場合があります

### 7. 自動実行の設定

1. Apps Scriptエディタで左側の時計アイコン「トリガー」をクリック
2. 右下の「トリガーを追加」
3. 設定：
   - 実行する関数：`fetchAndAnalyze`
   - イベントのソース：`時間主導型`
   - 時間ベースのトリガー：`週ベースのタイマー`
   - 曜日：`毎週月曜日`（または任意）
   - 時刻：`午前8時～9時`（または任意）
4. 「保存」

2週間に1回にするには、2つのトリガーを作成：
- 1つ目：第1週の月曜日
- 2つ目：第3週の月曜日

または、月2回（1日と15日など）に設定してください。

## 📊 使い方

### 自動更新

トリガー設定後、自動的に定期実行されます。

### 手動実行

データを今すぐ更新したい場合：
1. Apps Scriptエディタで「fetchAndAnalyze」を選択
2. 「実行」をクリック

### シートの見方

- **RAWデータ**：GA4から取得した生データ
- **ダッシュボード**：全体の数値とグラフ
- **人気記事ランキング**：TOP20の記事一覧
- **AI改善提案**：Geminiが自動生成した分析と改善案（誰でも閲覧可能）
- **最終レポート**：担当者が確認・編集後の正式レポート

## 🔧 カスタマイズ

### データ取得期間の変更

`Config.gs`の`DATA_PERIOD_DAYS`を変更

### ランキング件数の変更

`Config.gs`の`RANKING_COUNT`を変更

### AI分析対象の記事数を変更

`Config.gs`の`AI_ANALYSIS_COUNT`を変更

## 💰 コスト

- Google Analytics：無料
- Apps Script：無料
- Google Sheets：無料
- Gemini API：無料枠あり（月60リクエスト）

月2回の実行なら**完全無料**で運用可能です。

## 🐛 トラブルシューティング

### エラー：「Access denied」

- GA4でサービスアカウントに権限が付与されているか確認
- サービスアカウントのメールアドレスが正しいか確認

### エラー：「API key not valid」

- Gemini API Keyが正しく設定されているか確認
- Google AI Studioで新しいキーを再取得

### データが取得できない

- GA4プロパティIDが正しいか確認（507395772）
- GA4にデータが蓄積されているか確認

### Gemini分析が動かない

- Gemini API Keyが有効か確認
- APIの利用制限に達していないか確認

## 📞 サポート

問題が発生した場合は、このリポジトリのIssuesで報告してください。
