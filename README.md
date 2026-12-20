# 検索品質評価 学習伴走アプリ（search-quality-study-app）

初心者から始める生成AI・プログラミング科 修了制作として作成した、英語テキストの対訳・単語文法解説・練習問題・進捗管理を一元化したフルスタック Web アプリケーションです。

リポジトリ：`https://github.com/tomiko-miyake/search-quality-study-app`

---

## 1. アプリ概要

検索品質評価の学習に必要な英文・日本語訳・単語や文法メモ・確認問題を「学習カード」として管理し、カテゴリ別・ステータス別の絞り込みや演習記録を行えます。受検予定日と1日の目標枚数を登録すると、ダッシュボード上にカウントダウンと進捗率が表示されます。

### 開発した背景や理由

検索品質評価（英語の文章）の学習を進める中で、確認したい英文・日本語訳・単語や文法のメモ・練習問題・学習の進み具合が別々の資料に散らばりやすく、「どの表現が苦手か」「あと何枚取り組めばよいか」をすぐ把握しにくい課題を感じていました。

そこで、学習に必要な要素を1つの「学習カード」にまとめ、カテゴリ別・ステータス別の絞り込みから演習・進捗確認までを1つの画面群で完結できる学習伴走アプリとして開発しました。受検予定日や1日の目標枚数を設定できるようにし、日々の学習計画を意識しやすい構成にしています。

### 工夫した点・苦労した点と解決策

- **1回のミスだけで「苦手」にしない判定ルール（案A）**
  - 1回間違えただけでは `未学習` のまま維持し、不正解回数（`挑戦回数 - 正解回数`）が2回以上になったときに `苦手` へ切り替わるルールを設計・実装しました。
- **練習問題が未登録のカードへの配慮**
  - 初期データのID:4のように問題文が空のカードでもエラーや空白画面にならないよう、一覧に `問題未設定` バッジを表示し、演習画面では案内枠と編集画面へのリンクを出すようにしました。
- **外部翻訳の連携方法**
  - APIキーの管理や課金を避けつつ実用性を保つため、入力中の英文をセットした状態で Google翻訳 / DeepL を別タブで開く外部リンク方式を採用しました。
- **苦労した点①：Chrome の自動翻訳で日本語表示が崩れた**
  - 動作確認中に、ブラウザの自動翻訳によって画面内の日本語ラベルが不自然に変わる現象が発生しました。原因を切り分けたうえで `index.html` に `lang="ja" translate="no"` と `meta name="google" content="notranslate"` を指定し、表示崩れを防ぎました。
- **苦労した点②：フロントエンドとバックエンド間の通信（CORS）**
  - React（`localhost:5173`）と Spring Boot（`localhost:8080`）でポート番号が異なりAPI通信が制限される点について、`WebConfig.java` に `/api/**` 向けの CORS 設定を追加して解決しました。
- **苦労した点③：設計図と実装の差分整理**
  - 実装中に使いやすさを優先して、新規登録と編集の画面を `CardFormPage.jsx` で共通化するなどの調整を行いました。変更した箇所は「9. 初期設計からの主な変更点」に整理して記録しています。

### 主な機能一覧

- **受検計画・目標管理（`/settings`・`/top`）**
  - 利用者名（20文字以内）・受検予定日・1日の目標学習数（1〜50枚）の登録・更新・削除
  - 受検予定日までの残り日数カウントダウン表示
- **ダッシュボード（`/top`）**
  - 全カード数・習得済・苦手・未学習の件数集計と全体進捗バー（習得率）
  - カテゴリ別（5カテゴリ）の習得済・苦手枚数の表示と一覧画面への絞り込みリンク
- **学習カード一覧・検索（`/cards`）**
  - キーワード（英語原文・日本語訳・単語／文法解説を大文字小文字区別なく部分一致検索）・カテゴリ・ステータスの複合絞り込み
  - `問題未設定` カードへのバッジ表示、演習・編集・削除への導線
- **学習・演習（`/cards/:id/study`）**
  - 日本語訳／単語・文法解説／練習問題の正解の表示切り替え
  - 回答メモ欄（採点前の確認用・DBには保存されません）
  - `Google翻訳`・`DeepL` への外部リンク（英文をセットした状態で別タブ表示）
  - 演習結果の記録（案Aの苦手判定ルール）と前後カードへの移動
  - 練習問題が未登録のカードは案内メッセージと編集画面へのリンクを表示
- **学習カード登録・編集（`/cards/new`・`/cards/:id/edit`）**
  - 新規登録と編集を共通画面（`CardFormPage.jsx`）で実装
  - 入力文字数カウント、下書き英文の外部翻訳チェックリンク、編集時の手動ステータス変更
- **進捗リセット（`/settings`）**
  - 全カードのステータスを `未学習`、挑戦回数・正解回数を `0` に一括リセット（確認ダイアログ付き）

### 演習の「苦手」判定ルール（案A）

- **`習得済（正解）` を押した場合**：挑戦回数 +1、正解回数 +1、ステータスを **`習得済`** に更新
- **`苦手（もう一回）` を押した場合**：挑戦回数 +1 のみ実行し、不正解回数（`挑戦回数 - 正解回数`）が **2回以上** なら **`苦手`**、1回目なら **`未学習`** のまま維持

---

## 2. 使用技術・開発環境

| 区分                 | 技術・ツール                                                                                              |
| :------------------- | :-------------------------------------------------------------------------------------------------------- |
| **フロントエンド**   | JavaScript / React / Vite（v8.4.4） / React Router（`react-router-dom`） / CSS                            |
| **バックエンド**     | Java 21 / Spring Boot（Spring Web / Spring Data JPA / Bean Validation）                                   |
| **データベース**     | H2 Database（インメモリDB・起動時に `data.sql` で初期データ投入）                                         |
| **ビルド・リンター** | Maven / npm / Oxlint                                                                                      |
| **設計・開発・管理** | diagrams.net（draw.io） / IntelliJ IDEA / Visual Studio Code / Git / GitHub / GitHub Desktop / Windows 11 |

## 3. 画面構成（URLルート）

| URL                | 画面名                                   | コンポーネント      |
| :----------------- | :--------------------------------------- | :------------------ |
| `/`                | リダイレクト（`/top` へ自動遷移）        | `App.jsx`           |
| `/top`             | ダッシュボード                           | `TopPage.jsx`       |
| `/cards`           | カード一覧・検索（クエリパラメータ連携） | `CardsListPage.jsx` |
| `/cards/new`       | 学習カード新規登録                       | `CardFormPage.jsx`  |
| `/cards/:id/study` | 学習・演習                               | `StudyPage.jsx`     |
| `/cards/:id/edit`  | 学習カード編集                           | `CardFormPage.jsx`  |
| `/settings`        | 学習計画・設定                           | `SettingsPage.jsx`  |

※未定義のURLへアクセスした場合は `/top` へ遷移します。

---

## 4. スクリーンショット

### ダッシュボード（`/top`）

全カード数・習得済・苦手・未学習の件数、全体進捗バー、カテゴリ別の状況、受検日カウントダウンを確認できる画面です。

![ダッシュボード画面](./docs/images/01_top.png)

### カード一覧・検索（`/cards`）

キーワード・カテゴリ・ステータスで複合絞り込みができ、問題未設定バッジや演習・編集・削除ボタンから各操作へ進める画面です。

![カード一覧・検索画面](./docs/images/02_cards.png)

### 学習・演習（`/cards/1/study`）

英文の確認、外部翻訳リンク（Google翻訳 / DeepL）、訳や解説・正解の表示切り替え、案Aの判定ルールによる演習結果の記録を行う画面です。

![学習・演習画面](./docs/images/03_study.png)

### 学習カード新規登録・編集（`/cards/new`・`/cards/:id/edit`）

新規登録と編集を共通コンポーネント（`CardFormPage.jsx`）で実装した入力フォームです（画像は新規登録画面）。文字数カウントや下書き英文の翻訳確認リンクを備えています。

![学習カード登録・編集画面](./docs/images/04_form.png)

### 学習計画・設定（`/settings`）

利用者名・受検予定日・1日の目標学習数の登録・更新・削除と、全カードの進捗一括リセットを行える画面です。

![学習計画・設定画面](./docs/images/05_settings.png)

---

## 5. ディレクトリ構成

```text
search-quality-study-app/
├── README.md
├── docs/
│   └── images/                  # スクリーンショット保存先（任意）
├── backend/                     # Spring Boot バックエンド（ポート 8080）
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/main/
│       ├── java/com/example/backend/
│       │   ├── BackendApplication.java
│       │   ├── config/
│       │   │   └── WebConfig.java
│       │   ├── controller/
│       │   │   ├── CategoryController.java
│       │   │   ├── GlobalExceptionHandler.java
│       │   │   ├── StudyCardController.java
│       │   │   └── UserController.java
│       │   ├── dto/
│       │   │   ├── CategoryResponse.java
│       │   │   ├── MessageResponse.java
│       │   │   ├── ProgressRequest.java
│       │   │   ├── ProgressResponse.java
│       │   │   ├── StudyCardRequest.java
│       │   │   ├── StudyCardResponse.java
│       │   │   ├── UserRequest.java
│       │   │   └── UserResponse.java
│       │   ├── entity/
│       │   │   ├── Category.java
│       │   │   ├── StudyCard.java
│       │   │   └── User.java
│       │   └── repository/
│       │       ├── CategoryRepository.java
│       │       ├── StudyCardRepository.java
│       │       └── UserRepository.java
│       └── resources/
│           ├── application.properties
│           └── data.sql
└── frontend/                    # React + Vite フロントエンド（ポート 5173）
    ├── index.html
    ├── package.json
    └── src/
        ├── api.js
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   └── Header.jsx
        └── pages/
            ├── CardFormPage.jsx
            ├── CardsListPage.jsx
            ├── SettingsPage.jsx
            ├── StudyPage.jsx
            └── TopPage.jsx
```

---

## 6. ローカル起動手順

バックエンド（ポート `8080`）とフロントエンド（ポート `5173`）の両方を起動して利用します。

### 前提環境

- Java 21
- Node.js / npm
- IntelliJ IDEA / Visual Studio Code（任意）

### ① リポジトリを取得する場合

```powershell
git clone https://github.com/tomiko-miyake/search-quality-study-app.git
cd search-quality-study-app
```

### ② バックエンド（Spring Boot）を起動する

- **IntelliJ IDEA を使う場合**
  1. `backend` フォルダをプロジェクトとして開く
  2. `BackendApplication` の実行ボタン（緑色の `▷`）をクリックする
  3. コンソールに `Started BackendApplication` と表示されたら起動完了
- **コマンドで起動する場合（Windows PowerShell）**
  ```powershell
  cd backend
  .\mvnw.cmd spring-boot:run
  ```

### ③ フロントエンド（React + Vite）を起動する

別のターミナルを開き、以下を実行します。

```powershell
cd frontend
npm install
npm run dev
```

### ④ ブラウザでアクセスする

- アプリ画面：`http://localhost:5173/top`
- H2 コンソール：`http://localhost:8080/h2-console`
  - JDBC URL：`jdbc:h2:mem:studyapp`
  - User Name：`sa`
  - Password：（空欄）

> **注意**：H2 はインメモリデータベースのため、バックエンドを停止・再起動すると、データは起動時の初期状態（`data.sql`）に戻ります。

---

## 7. データベース・初期データ

| テーブル名    | 主な項目                                                                                                                                                   | 初期件数                                                                           |
| :------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `categories`  | `category_id`, `category_name`                                                                                                                             | 5件（1:概要対訳 / 2:必須 / 3:推奨 / 4:複合 / 5:レアケース）                        |
| `study_cards` | `card_id`, `category_id`, `english_text`, `japanese_text`, `word_grammar_note`, `quiz_question`, `quiz_answer`, `status`, `attempt_count`, `correct_count` | 10件（習得済2件［ID:1,3］ / 苦手1件［ID:7］ / 未学習7件、ID:4 は問題・解答が空欄） |
| `users`       | `user_id`, `user_name`, `exam_date`, `daily_goal`                                                                                                          | 0件（画面から登録確認できるよう初期未登録）                                        |

---

### ER図（データベース設計）

```mermaid
erDiagram
    categories ||--o{ study_cards : "分類（1対多）"

    categories {
        bigint category_id PK "カテゴリID"
        varchar category_name "カテゴリ名"
    }

    study_cards {
        bigint card_id PK "カードID"
        bigint category_id FK "カテゴリID"
        text english_text "英語原文"
        text japanese_text "日本語訳"
        text word_grammar_note "単語・文法解説"
        text quiz_question "練習問題"
        text quiz_answer "正解"
        varchar status "ステータス"
        int attempt_count "挑戦回数"
        int correct_count "正解回数"
    }

    users {
        bigint user_id PK "利用者ID"
        varchar user_name "利用者名（20文字以内）"
        date exam_date "受検予定日"
        int daily_goal "1日の目標枚数（1〜50）"
    }
```

※`categories` と `study_cards` は `category_id` による1対多の関係です。`users` は単一利用者向けの学習計画テーブルのため、現時点では他テーブルとリレーションを持たない独立構成にしています（複数利用者対応は「今後の改善案」に記載）。

## 8. API 一覧（全11本）

| No  | メソッド | パス                       | 概要                                                       |
| :-: | :------: | :------------------------- | :--------------------------------------------------------- |
|  1  |  `GET`   | `/api/user`                | 利用者・計画取得（未登録時は `404`）                       |
|  2  |  `POST`  | `/api/user`                | 利用者・計画の新規登録・更新（初回 `201` / 更新 `200`）    |
|  3  | `DELETE` | `/api/user/{id}`           | 利用者・計画の削除                                         |
|  4  |  `GET`   | `/api/categories`          | カテゴリ一覧取得（`category_id` 昇順）                     |
|  5  |  `GET`   | `/api/cards`               | 学習カード一覧・検索（`keyword`, `category_id`, `status`） |
|  6  |  `GET`   | `/api/cards/{id}`          | 学習カード詳細取得（存在しない場合は `404`）               |
|  7  |  `POST`  | `/api/cards`               | 学習カード新規登録（`201`）                                |
|  8  |  `PUT`   | `/api/cards/{id}`          | 学習カード更新                                             |
|  9  | `DELETE` | `/api/cards/{id}`          | 学習カード削除                                             |
| 10  |  `PUT`   | `/api/cards/{id}/progress` | 演習結果更新（案Aの苦手判定ルール）                        |
| 11  |  `PUT`   | `/api/cards/reset`         | 全カードの進捗一括リセット                                 |

※入力チェックエラー・JSON形式不正・IDパラメータ不正時は `GlobalExceptionHandler` により HTTP `400` と日本語メッセージの JSON（`{"message": "..."}`）を返します。

---

## 9. 初期設計からの主な変更点

開発・動作確認を進める中で、使いやすさと整合性を高めるために以下の点を調整しました。

| 項目                       | 変更・確定内容                                                                                                                                                         |
| :------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ルーティングと画面構成** | `/` と未定義URLは `/top` に自動遷移。新規登録（`/cards/new`）と編集（`/cards/:id/edit`）は `CardFormPage.jsx` で共通化                                                 |
| **「苦手」判定ルール**     | 案Aに確定。`習得済（正解）` は正解数+1・`習得済`、`苦手（もう一回）` は挑戦数+1のみ行い、不正解回数（挑戦−正解）2回以上で `苦手`（1回目は `未学習` のまま）            |
| **問題未設定カード対応**   | `quiz_question` が空のカード（例：ID:4）は、一覧で `問題未設定` バッジ、演習画面で案内枠と編集画面への導線を表示                                                       |
| **APIレスポンス項目**      | 一覧やバッジ表示を整理するため、カード系APIの返却 JSON に `category_name` を追加                                                                                       |
| **外部翻訳・自動翻訳対策** | 外部翻訳は Google翻訳・DeepL へのリンク方式を採用。ブラウザの自動翻訳で日本語表示が崩れないよう `index.html` に `lang="ja" translate="no"` と `notranslate` 指定を追加 |
| **CORS 設定**              | React（`http://localhost:5173`）から Spring Boot（`http://localhost:8080`）へ通信できるよう `WebConfig.java` で `/api/**` へのアクセスを許可                           |

---

## 10. 今後の改善案

- データベースの永続化（ファイル保存型 H2 や PostgreSQL 等への切り替え）
- 学習カードの一括インポート／エクスポート（CSV / JSON）
- 演習履歴（日別学習数・正答率推移）のグラフ表示
- 複数利用者対応・認証機能の追加
