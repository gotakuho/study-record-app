
# 学習記録アプリ

## アプリの概要

毎日の勉強時間を記録するためのWebアプリです。
勉強した科目、時間、内容などを記録できます。

## 公開URL

https://study-record-app-nine.vercel.app/

## GitHub

https://github.com/gotakuho/study-record-app

## 主な機能

- ログインとログアウト
- 学習科目の選択
- 学習時間とメモの入力
- 学習記録の追加と削除
- 合計勉強時間の計算
- 学習記録の件数表示
- データベースへの保存
- ユーザーごとの学習記録の表示

## 使用した技術

- Next.js（App Router）
- React
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- Jest
- React Testing Library
- GitHub Actions
- Vercel

## データベース

最初はlocalStorageを使っていましたが、
Supabaseを使ってデータベースに保存するように変更しました。

同じアカウントでログインすると、
別の端末でも学習記録を確認できます。

使用したテーブル：study_records

## セキュリティ

Supabase Authenticationを使って、
ログイン機能を作りました。

RLSを設定して、自分の学習記録だけを
取得、追加、削除できるようにしました。

環境変数を使用しています。
.env.localはGitHubにアップロードしていません。

動作確認にはテスト用のアカウントを使用しました。

## 自動テスト

JestとReact Testing Libraryを使って、
合計9件のテストを作りました。

テストファイル：

- app/study-utils.test.ts
- app/page.test.tsx

## CI

GitHub Actionsを使って、
以下の処理を自動で実行するようにしました。

- lint
- test
- build

設定ファイル：

.github/workflows/ci.yml

実行結果：

https://github.com/gotakuho/study-record-app/actions

## 設計の工夫

勉強時間が簡単に分かるように、
合計時間と記録の件数を表示しました。

また、画面をシンプルにして、
使いやすくなるようにしました。

学習時間の計算処理を別のファイルに分けて、
テストしやすくしました。

ユーザーごとにデータを管理できるように、
ログイン機能とデータベースを追加しました。

## 生成AIの利用

コードの作成、コードの意味の確認、
エラーの修正、テストコードの作成に
生成AIを利用しました。

## 感想

最初はデータベースやテストの設定が難しかったです。

今回の課題を通して、Webアプリの作成だけではなく、
データベース、ログイン機能、テスト、
自動化、公開の方法も勉強しました。
