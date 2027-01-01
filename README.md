# QRコード作成ツール

[QRコード作成ツールを開く](https://tatt61880.github.io/qr/)

[index.html](index.html) の入力欄に文字列を入れると、ブラウザ内でQRコードの画像が更新されます。日本語や絵文字にも対応しています。生成したQRコードは「拡大表示」で画面いっぱいに表示したり、「PNG保存」で画像として保存したりできます。

「入力内容をラベルとして画像に含める」にチェックを入れると、QRコードの下に入力内容が表示されます。拡大表示と保存したPNGにも同じラベルが入ります。

- [src/main.js](src/main.js) で入力、画像の描画、エラー表示を処理します。
- [lib/qrcode.js](lib/qrcode.js) は Kazuhiko Arase 氏の QRCode for JavaScript（MITライセンス）です。数字・英数字・UTF-8のバイト列を入力に応じて符号化します。混在する文字列でも、18桁以上連続する半角数字は数字モードで符号化します。

QRコードは株式会社デンソーウェーブの登録商標です。

## 作者欄のロゴ

[X](https://about.x.com/ja/who-we-are/brand-toolkit)、[Bluesky](https://bsky.social/about/support/icons)、[GitHub](https://brand.github.com/foundations/logo) のロゴの権利は各社に帰属します。

## 動作確認と公開

変換処理を変更したら、`こんにちは🌸` などを入力して読み取り結果を確認します。長すぎる入力でエラーが表示された後、短い文字列に戻すと画像が再表示されることも確認します。

スクロール中もヘッダーが画面上部に残ります。
下にスクロールしてからタイトルを押すと、ページの先頭に戻ります。先頭ではタイトルのリンクは無効です。
この操作ではクエリパラメータを保持し、URLからフラグメントだけを削除します。閲覧履歴の項目は増えません。

公開版のヘッダーには、配信用のHTMLを生成した日付を日本時間で表示します。日付にマウスを合わせるかタップすると、時刻も確認できます。ローカル版は `LOCAL` と表示します。

`npm test` ではQRコードの符号化、公開用ファイル名の書き換え、ヘッダーの日時の設定を検証します。
`make` は必要に応じて `npm ci` を実行し、`npm test` と `npm run lint` を順に実行します。
`npm run lint` ではHTMLを検証し、JavaScriptとCSSを自動修正・整形します。
`src/*.js` と `.github/scripts/*.mjs` はESLintとPrettierの対象です。
`npm run lint:check` はファイルを書き換えずに検査します。GitHub Pages には、整形チェックを含む検査に合格したコミットだけを公開します。

`main` へのプッシュ時には [GitHub Actions](.github/workflows/pages-hash.yml) が公開用のコピーを作り、[ビルドスクリプト](.github/scripts/hashfilenames.mjs) がCSSとJavaScriptのファイル名にハッシュを付け、HTMLの参照先を更新します。
