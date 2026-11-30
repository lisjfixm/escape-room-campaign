# Escape Room Campaign — 廢棄監獄七章四十七房逃脫戰役

第一人稱 3D 寫實密室逃脫原型，React 19 + Vite 8 + Three.js 0.187 + TypeScript。
橫跨監獄、下水道、廢棄小鎮、警署大樓、貨運列車、碼頭倉庫與隱藏檔案室共七章四十七座連接場景；含六枚隱藏證物收集與雙重結局。

## 本機執行

```bash
npm install --legacy-peer-deps
npm run dev
```

- 開發伺服器：`http://localhost:3000`
- 型別檢查：`npm run lint`
- 測試：`npx tsx --test src/game/*.test.ts`
- 生產建置：`npm run build`（產出 `dist/`）

## 線上把玩

https://lisjfixm.github.io/escape-room-campaign/

## 部署 GitHub Pages

原始碼於 `main` 分支；建置產出發布至 `gh-pages` 分支根目錄（legacy Pages）。
`vite.config.ts` 使用 `base: './'`，以相對路徑載入靜態資源。

## 備註

- 音訊為 WebAudio 即時合成，無外部音訊資源。
- 存檔使用 localStorage，不依賴後端服務。
