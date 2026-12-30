# Tutti

## デプロイ

Vercelには静的サイトとして `index.html` をデプロイします。Supabaseの
`schema.sql` はVercelに配置するファイルではなく、SupabaseのSQL Editorで
実行してデータベースに適用してください。デプロイ対象からは
`supabase/schema.sql` を除外しています。

1. SupabaseのSQL Editorで `supabase/schema.sql` を実行する
2. 楽器・備品台帳を使う場合は `supabase/equipment_ledger.sql` を実行する
3. Vercelでこのリポジトリを静的サイトとしてデプロイする

## スマートフォンで使う

HTTPSで公開したTuttiをスマートフォンのブラウザーで開いてインストールします。

- Android/Chrome: 画面上部のインストールボタン、またはブラウザーのメニューから「アプリをインストール」
- iPhone/Safari: 共有メニューから「ホーム画面に追加」

アプリの画面外枠はキャッシュされますが、認証・団体データ・画像/音源には通信が必要です。オフラインではログインやデータ更新はできません。

`schema.sql` は従来のメール・パスワード登録時に学校・部活とプロフィールを安全に作成する
データベーストリガーを設定します。Google / Microsoft OAuth とメールOTPでは、認証後の初期設定で
プロフィールの登録または招待コードによる団体参加を確定します。既存のSupabaseプロジェクトにも
最新のSQLを再実行して `profiles.is_onboarded` と `complete_profile_onboarding` を適用してください。
団体作成アカウントには学年・パートを保存せず、管理者名は学校名と団体名から自動設定します。
組織アカウントの識別には既存の `schools.created_by` と管理者権限を利用します。
サービスロールキーをHTMLに設定しないでください。
OAuthを使う場合はSupabase AuthでGoogleとAzure（Microsoft）を有効にし、アプリの公開URLを
認証プロバイダーおよびSupabaseのRedirect URLsに登録してください。

組織の登録者へ招待コードと基本情報をメール送信するには、Supabase Edge Functionと
Resendの送信元ドメイン設定が必要です。チャットやソースコードへ共有したResend APIキーは
失効させ、新しいキーを発行してください。キーはHTMLやGitに置かず、Supabase Dashboardの
「Edge Functions」→「Secrets」へ直接登録します。

1. Supabase SQL Editorで最新の `supabase/schema.sql` を実行する
   （アカウント削除フィードバック用テーブルと組織削除関数も作成されます）
2. Resendで送信元ドメインを検証する
3. Supabase CLIを対象プロジェクトにリンクし、Edge Functionsをデプロイする

```sh
supabase functions deploy send-organization-welcome
supabase functions deploy manage-member
supabase functions deploy join-group
```

組織アカウント削除では、`index.html` が `manage-member` Function に
`action: "delete-organization"` と `schoolId` を送信します。対応する分岐は
`supabase/functions/manage-member/index.ts` に実装されています。
実行時に `Unsupported action` が返る場合は、フロントエンドが接続するSupabase
プロジェクトに最新のFunctionがデプロイされていません。`manage-member` を
再デプロイしてください。VercelへのデプロイだけではEdge Functionは更新されません。

Supabase DashboardのEdge Function Secretsに次の値を登録してください。

`manage-member` Functionは同じ団体の管理者だけに所属ごとの部員情報編集と除籍を許可します。
他団体の所属が残る場合はAuthアカウントを維持し、最後の管理者や自分自身の除籍は拒否します。
`join-group` Functionはログインユーザーの認証と招待コードを検証し、追加の所属を作成します。
- `TUTTI_APP_URL`: VercelにデプロイしたTuttiのURL

Functionは認証ユーザーが学校作成者かつ管理者であることを確認し、登録メールアドレスへ
団体名・招待コード・アプリURLを送信します。送信済み時刻を記録して重複送信を防ぎます。
`manage-member` Functionは同じ団体の管理者だけに所属プロフィールの編集と除籍を許可します。
他団体の所属が残る場合はAuthアカウントを維持し、最後の所属を外した場合だけアカウントも削除します。
本人によるアカウント削除では、退会理由をユーザーIDと紐づけずに保存してからAuthアカウントを削除します。管理者が一人だけの団体がある場合は、別の管理者を設定するまで削除できません。組織アカウントの削除では、団体データ・所属・写真・音源を削除し、ほかの団体にも所属するユーザーのアカウントとデータは維持します。その団体だけに所属するユーザーのアカウントは削除されます。削除対象の部員が別団体の組織アカウントも担っている場合は、誤削除防止のため処理を中止します。既存環境には `supabase/organization_deletion.sql` をSQL Editorで適用してから `manage-member` Functionを再デプロイしてください。退会理由テーブルがまだない環境では、先に `supabase/account_deletion_feedback.sql` も実行してください。
`join-group` Functionは認証ユーザーのプロフィール情報を使い、招待コードから追加の所属を作成します。

部員はホーム画面に表示される招待コードを使って参加できます。このコードは同じ団体の
ログイン済みユーザー全員に表示されます。コードを知っている人が参加できる仕様です。

401が続く場合は、Vercelのデプロイ詳細に表示されるエラーを確認してください。
VercelアカウントやGit連携の認証エラーは、SQLファイルの配置とは別に設定の確認が必要です。