# 廢棄監獄：七章四十七房逃脫戰役（Escape Room Campaign）

第一人稱 3D 寫實恐怖密室逃脫全戰役靜態網頁應用程式，涵蓋七大章節、四十七座獨立相連場景、六枚隱藏證物與雙重結局，並支援繁體中文（預設）、簡體中文、英文與日文四語即時切換。

## 線上展示

- GitHub Pages：https://lisjfixm.github.io/escape-room-campaign/
- 原始碼儲存庫：https://github.com/lisjfixm/escape-room-campaign

## 技術架構

- **前端框架**：React 19 + TypeScript 7
- **3D 引擎與音訊**：Three.js 0.187 + Web Audio API（10 首 Ogg Vorbis 獨立配樂母帶與環境音效層）
- **建置與樣式**：Vite 8（相對路徑 `base: './'` 靜態建置）+ Tailwind CSS v4
- **單元測試**：Node `node:test` + `tsx`（`src/game/*.test.ts`）

## 章節規模

1. `L1` 廢棄監獄（含支線儲藏室）
2. `L2` 地下排水網
3. `L3` 廢棄小鎮
4. `L4` 警署大樓
5. `L5` 貨運列車
6. `L6` 碼頭倉庫
7. `HIDDEN` 隱藏檔案室（集齊六枚證物觸發真結局）

## 開發與建置指令

```bash
npm install
npm run dev      # 啟動本地開發伺服器（http://localhost:3000）
npm run lint     # TypeScript 型別檢查（tsc --noEmit）
npm run test     # 執行全部單元測試（tsx --test src/game/*.test.ts）
npm run build    # 產出靜態部署檔案至 dist/
npm run preview  # 預覽 dist/ 靜態建置成果
```
