# 廢棄監獄：七章四十七房逃脫戰役

第一人稱 3D 寫實密室逃脫全戰役，橫跨監獄、下水道、廢棄小鎮、警署大樓、貨運列車、碼頭倉庫與隱藏檔案室，共七章四十七座獨立連接場景。

- 技術棧：React 19 + Vite + TypeScript + Three.js
- 純前端靜態產物，無後端 API 呼叫

## 本地開發

必要條件：Node.js 18+

1. 安裝依賴：`npm install`
2. 啟動開發伺服器：`npm run dev`
3. 執行測試：`npm run test`
4. 型別檢查：`npm run lint`
5. 建置：`npm run build`（產出在 `dist/`）

## 部署

建置產物為相對路徑（`base: './'`），可直接放在靜態主機子目錄。`dist/` 內容發布到 Pages 分支根目錄即可。
