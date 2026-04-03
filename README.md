# Budget Book (家計簿アプリ)

シンプルで高機能な家計簿 Web アプリケーション。
PC ブラウザでもスマートフォンでも快適に使えるレスポンシブデザインで、複数端末からのアクセスに対応しています。

## 主な機能

### 収支管理
- 日付・種別（収入/支出）・カテゴリ・金額・メモを入力して記録
- 一覧表示、編集、削除（確認ダイアログ付き）
- 月別フィルタリングで過去の記録を確認

### カテゴリ管理
- デフォルトカテゴリ（食費、住居費、給与 など）がプリセット
- カスタムカテゴリの追加が可能

### 集計・グラフ
- **月次サマリー**: 収入合計・支出合計・収支バランスを表示
- **カテゴリ別内訳**: 各カテゴリの支出額と割合を表示、支出が多いカテゴリをハイライト
- **ドーナツチャート**: カテゴリ別支出を視覚化
- **月別棒グラフ**: 直近6ヶ月の収入・支出推移を表示

### 月間予算管理
- カテゴリごとに月間予算を設定
- プログレスバーで予算消化率を視覚化
- 超過時は警告色（赤）で表示

### サブスクリプション管理
- 定期支出（月額/年額）を登録・管理
- 月額換算コストを自動計算して表示

### 無駄遣いアラート
- 前月と比較して支出が大幅に増加したカテゴリを自動検出
- 30% 以上増加で警告を表示

### データ入出力
- **CSV エクスポート**: 全取引データを CSV ファイルとしてダウンロード（Excel 対応 BOM 付き UTF-8）
- **CSV インポート**: CSV ファイルから取引データを一括登録

### テーマ
- ダークモード / ライトモードの切り替え対応
- テーマ設定はブラウザごとに保存

## 技術スタック

| レイヤー | 技術 |
|----------|------|
| フロントエンド | React 19, TypeScript (strict) |
| ビルドツール | Vite 8 |
| バックエンド | Express 5, TypeScript |
| データベース | SQLite (better-sqlite3) |
| テスト | Vitest |
| CSS | カスタムプロパティによるテーマ切替、レスポンシブ対応 |

## プロジェクト構成

```
budget-book/
├── server/
│   ├── db.ts          # SQLite データベース初期化・テーブル定義
│   └── index.ts       # Express REST API サーバー
├── src/
│   ├── components/    # React コンポーネント
│   │   ├── BudgetManager.tsx       # 月間予算管理
│   │   ├── CategoryBreakdown.tsx   # カテゴリ別内訳
│   │   ├── DataIO.tsx              # CSV エクスポート/インポート
│   │   ├── DonutChart.tsx          # ドーナツチャート (SVG)
│   │   ├── MonthFilter.tsx         # 月別フィルター
│   │   ├── MonthlyChart.tsx        # 月別棒グラフ (SVG)
│   │   ├── SpendingAlerts.tsx      # 無駄遣いアラート
│   │   ├── SubscriptionManager.tsx # サブスク管理
│   │   ├── Summary.tsx             # 月次サマリー
│   │   ├── ThemeToggle.tsx         # テーマ切替ボタン
│   │   ├── TransactionForm.tsx     # 取引入力フォーム
│   │   └── TransactionList.tsx     # 取引一覧
│   ├── hooks/         # カスタムフック
│   │   ├── useBudgets.ts        # 予算の CRUD + 予算ステータス計算
│   │   ├── useCategories.ts     # カテゴリの取得・追加
│   │   ├── useSubscriptions.ts  # サブスクの CRUD + 月額コスト計算
│   │   ├── useTheme.ts          # ダーク/ライトテーマ管理
│   │   └── useTransactions.ts   # 取引の CRUD
│   ├── utils/
│   │   ├── aggregation.ts   # 集計ロジック（フィルタ、サマリー、アラート等）
│   │   ├── api.ts           # バックエンド API クライアント
│   │   ├── categories.ts    # デフォルトカテゴリ定義
│   │   ├── csv.ts           # CSV エクスポート/インポート
│   │   ├── storage.ts       # テーマ設定の localStorage 管理
│   │   └── __tests__/       # ユニットテスト (30件)
│   ├── types/index.ts   # TypeScript 型定義
│   ├── App.tsx          # メインアプリケーション
│   └── App.css          # 全スタイル定義
├── data/                # SQLite データベースファイル (gitignore)
├── package.json
├── vite.config.ts       # Vite 設定 (API プロキシ含む)
├── tsconfig.json
├── tsconfig.app.json
└── tsconfig.server.json
```

## セットアップ

### 必要環境

- Node.js 18 以上

### インストール

```bash
git clone <repository-url>
cd budget-book
npm install
```

### 開発

サーバー（port 3001）と Vite dev server を同時起動:

```bash
npm run dev
```

個別に起動する場合:

```bash
npm run dev:server   # Express サーバー (ファイル変更で自動リスタート)
npm run dev:client   # Vite dev server
```

### ビルド・本番起動

```bash
npm run build   # TypeScript コンパイル + Vite ビルド
npm start       # 本番サーバー起動 (port 3001)
```

ブラウザで `http://localhost:3001` を開いてください。
同じネットワーク内の他の端末からは `http://<PCのIPアドレス>:3001` でアクセスできます。

### テスト

```bash
npm test            # テスト実行
npm run test:watch  # ウォッチモード
```

## API エンドポイント

| メソッド | パス | 説明 |
|----------|------|------|
| GET | `/api/transactions` | 全取引を取得 |
| POST | `/api/transactions` | 取引を追加 |
| POST | `/api/transactions/bulk` | 取引を一括追加 (CSV インポート用) |
| PUT | `/api/transactions/:id` | 取引を更新 |
| DELETE | `/api/transactions/:id` | 取引を削除 |
| GET | `/api/categories` | カテゴリ一覧を取得 |
| POST | `/api/categories` | カテゴリを追加 |
| GET | `/api/subscriptions` | サブスク一覧を取得 |
| POST | `/api/subscriptions` | サブスクを追加 |
| DELETE | `/api/subscriptions/:id` | サブスクを削除 |
| GET | `/api/budgets` | 予算一覧を取得 |
| PUT | `/api/budgets/:category` | 予算を設定/更新 |
| DELETE | `/api/budgets/:category` | 予算を削除 |

## レスポンシブデザイン

- **PC (861px 以上)**: 2カラムレイアウト。左に入力フォーム・統計、右に取引一覧
- **モバイル (860px 以下)**: タブ切替 UI（入力 / 統計 / 一覧）でコンパクトに表示

## データベース

SQLite を使用し、`data/budget-book.db` にデータが保存されます。
初回起動時にテーブルとデフォルトカテゴリが自動作成されます。
`data/` ディレクトリは `.gitignore` に含まれています。
