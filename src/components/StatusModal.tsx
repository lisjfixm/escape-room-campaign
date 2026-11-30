import React from 'react';
import { GameState, RoomId } from '../game/types';
import { CAMPAIGN_ROOMS, getLevelMeta } from '../game/campaignData';
import { QualityTier, UserSettings } from '../game/settings';

interface StatusModalProps {
  state: GameState;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onContinueNextLevel: (nextRoom: RoomId) => void;
  onOpenCampaignMap: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  state,
  settings,
  onUpdateSettings,
  onResume,
  onRestart,
  onReturnTitle,
  onContinueNextLevel,
  onOpenCampaignMap,
}) => {
  if (state.phase !== 'paused' && state.phase !== 'gameover') return null;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const roomSpec = CAMPAIGN_ROOMS[state.currentRoom];
  const levelMeta = getLevelMeta(roomSpec.levelId);

  if (state.phase === 'paused') {
    const qualityOptions: Array<{ id: QualityTier; label: string }> = [
      { id: 'auto', label: '自動' },
      { id: 'high', label: '高畫質' },
      { id: 'low', label: '省電流暢' },
    ];

    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="遊戲已暫停與設定"
      >
        <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto prison-scroll bg-[#161917] border border-[#4c514d] p-5 sm:p-7 text-[#e6e1d5] shadow-2xl">
          <div className="text-xs text-[#d6ae63] tracking-[0.14em]">
            {levelMeta.name} · {roomSpec.name}
          </div>
          <h2 className="font-display-serif text-xl sm:text-2xl font-bold mt-1">
            遊戲已暫停
          </h2>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="bg-[#1e2220] border border-[#343936] p-2.5">
              <div className="text-[11px] text-[#aba69a]">已耗時間</div>
              <div className="font-mono-tabular text-base font-semibold mt-0.5 text-[#efe8d8]">
                {formatTime(state.elapsedSeconds)}
              </div>
            </div>
            <div className="bg-[#1e2220] border border-[#343936] p-2.5">
              <div className="text-[11px] text-[#aba69a]">已探索房間</div>
              <div className="font-mono-tabular text-base font-semibold mt-0.5 text-[#ddb269]">
                {state.visitedRooms.length} / 47
              </div>
            </div>
            <div className="bg-[#1e2220] border border-[#343936] p-2.5">
              <div className="text-[11px] text-[#aba69a]">隱藏證物</div>
              <div className="font-mono-tabular text-base font-semibold mt-0.5 text-[#e6c87e]">
                {state.collectibles.length} / 6
              </div>
            </div>
          </div>

          {/* Audio, BGM, Sensitivity & Graphics Quality Settings (v7 Section 4.4 / 7.3) */}
          <div className="mt-5 p-3.5 bg-[#1b201d] border border-[#373d39] flex flex-col gap-3.5">
            <div className="text-xs font-semibold text-[#d9bc82] tracking-wider">
              音效、配樂與操控設定
            </div>

            {/* BGM Toggle + Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="bgm-vol-slider" className="text-[#dcd6c8]">
                  章節配樂（BGM）
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-[#b4afa2]">
                    {settings.bgmEnabled ? `${Math.round(settings.bgmVolume * 100)}%` : '已關閉'}
                  </span>
                  <button
                    type="button"
                    data-testid="settings-bgm-toggle"
                    onClick={() => onUpdateSettings({ bgmEnabled: !settings.bgmEnabled })}
                    className={`min-h-[34px] px-2.5 border text-[11px] cursor-pointer transition-colors ${
                      settings.bgmEnabled
                        ? 'bg-[#4f3d28] border-[#c79d52] text-[#f5ebd6]'
                        : 'bg-[#151816] border-[#3d423e] text-[#9b968a]'
                    }`}
                  >
                    {settings.bgmEnabled ? '開啟' : '靜音'}
                  </button>
                </div>
              </div>
              <input
                id="bgm-vol-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.bgmVolume * 100)}
                disabled={!settings.bgmEnabled}
                onChange={(e) => onUpdateSettings({ bgmVolume: Number(e.target.value) / 100 })}
                className="w-full accent-[#c79d52] cursor-pointer disabled:opacity-40"
              />
            </div>

            {/* SFX & Ambience Toggle + Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="sfx-vol-slider" className="text-[#dcd6c8]">
                  互動音效與環境底噪
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-[#b4afa2]">
                    {settings.sfxEnabled ? `${Math.round(settings.sfxVolume * 100)}%` : '已關閉'}
                  </span>
                  <button
                    type="button"
                    data-testid="settings-sfx-toggle"
                    onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
                    className={`min-h-[34px] px-2.5 border text-[11px] cursor-pointer transition-colors ${
                      settings.sfxEnabled
                        ? 'bg-[#4f3d28] border-[#c79d52] text-[#f5ebd6]'
                        : 'bg-[#151816] border-[#3d423e] text-[#9b968a]'
                    }`}
                  >
                    {settings.sfxEnabled ? '開啟' : '靜音'}
                  </button>
                </div>
              </div>
              <input
                id="sfx-vol-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.sfxVolume * 100)}
                disabled={!settings.sfxEnabled}
                onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) / 100 })}
                className="w-full accent-[#c79d52] cursor-pointer disabled:opacity-40"
              />
            </div>

            {/* Look Sensitivity Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="look-sens-slider" className="text-[#dcd6c8]">
                  視角轉動靈敏度
                </label>
                <span className="font-mono-tabular text-[11px] text-[#d6be8c]">
                  {settings.lookSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                id="look-sens-slider"
                type="range"
                min={40}
                max={200}
                step={10}
                value={Math.round(settings.lookSensitivity * 100)}
                onChange={(e) =>
                  onUpdateSettings({ lookSensitivity: Number(e.target.value) / 100 })
                }
                className="w-full accent-[#c79d52] cursor-pointer"
              />
            </div>

            {/* Quality Tier */}
            <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-[#2d332f]">
              <span className="text-[#dcd6c8]">畫面效能模式</span>
              <div className="flex items-center gap-1">
                {qualityOptions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onUpdateSettings({ qualityTier: q.id })}
                    className={`min-h-[34px] px-2.5 border text-[11px] cursor-pointer transition-colors ${
                      settings.qualityTier === q.id
                        ? 'bg-[#4f3d28] border-[#c79d52] text-[#f5ebd6]'
                        : 'bg-[#151816] border-[#3d423e] text-[#a5a094] hover:text-[#dfd9ca]'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="w-full py-3 min-h-[44px] bg-[#8f4c2f] hover:bg-[#a65a38] border border-[#c7865e]/60 text-[#f5efe4] text-sm font-medium cursor-pointer transition-colors"
            >
              繼續逃脫 <span className="hidden sm:inline">[Esc]</span>
            </button>
            <button
              type="button"
              onClick={onOpenCampaignMap}
              className="w-full py-3 min-h-[44px] bg-[#242c28] hover:bg-[#2f3934] border border-[#4e5953] text-[#dfd9ca] text-sm cursor-pointer transition-colors"
            >
              開啟戰役章節地圖（47 房）
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRestart}
                className="flex-1 py-3 min-h-[44px] bg-[#222724] hover:bg-[#2d3330] border border-[#444a46] text-[#d6d2c8] text-sm cursor-pointer transition-colors"
              >
                重新開始戰役
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="flex-1 py-3 min-h-[44px] bg-[#181c1a] hover:bg-[#232826] border border-[#353a37] text-[#b4afa2] text-sm cursor-pointer transition-colors"
              >
                返回標題畫面
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Victory / Chapter Clear / Normal Ending / True Ending Modal (phase === 'gameover')
  const snap = state.victorySnapshot;
  const endingType = snap?.endingType ?? state.endingType ?? 'chapter_clear';
  const nextRoom = snap?.nextLevelStartRoom;
  const collectiblesFound = snap?.collectiblesFound ?? state.collectibles.length;

  const copy =
    endingType === 'true'
      ? {
          eyebrow: '真結局 · 1984 封存檔案完全解密',
          title: '真相大白・深淵終結',
          body: '六枚遺落於監獄、下水道、廢棄小鎮、警署大樓、貨運列車與七號碼頭的證物在黃銅展台齊鳴。封存多年的清河計畫原始卷宗隨中央台解鎖而重見天日，整起秘密轉運與封鎖事件終獲徹底揭露。',
        }
      : endingType === 'normal'
        ? {
            eyebrow: '普通結局 · 七號碼頭撤離',
            title: '成功逃出封鎖港區',
            body: '港區最終大閘門轟然滑開，海風捲走倉庫的潮濕與鐵鏽。你穿越了六大章節的重重機關重獲自由——但仍有未解的封鎖真相埋藏於隱藏檔案室之中（集齊六枚隱藏證物即可觸發真結局）。',
          }
        : {
            eyebrow: '第一章通關 · 廢棄監獄',
            title: '成功逃離廢棄監獄',
            body: '大門橫向鐵柵滑開，黃黑升降欄杆高高升起。前方連接著通往市區外圍的地下排水豎井——整場七章四十七房的逃脫戰役才剛揭開序幕。',
          };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/84 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      <div
        className={`w-full max-w-md max-h-[88dvh] overflow-y-auto prison-scroll p-5 sm:p-8 text-[#ebe6da] shadow-2xl border ${
          endingType === 'true'
            ? 'bg-[#1a1812] border-[#c49d4d]'
            : 'bg-[#161a18] border-[#7c6a49]'
        }`}
      >
        <div className="text-xs text-[#d6ae63] tracking-[0.18em]">{copy.eyebrow}</div>
        <h2 className="font-display-serif text-2xl sm:text-3xl font-bold mt-1.5">{copy.title}</h2>
        <p className="text-xs sm:text-sm text-[#c7c1b3] mt-2.5 leading-relaxed">{copy.body}</p>

        {snap && (
          <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="bg-[#1e2320] border border-[#39403c] p-2.5">
              <div className="text-[11px] text-[#aba69a]">耗時</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#f0e9d8]">
                {formatTime(snap.clearSeconds)}
              </div>
            </div>
            <div className="bg-[#1e2320] border border-[#39403c] p-2.5">
              <div className="text-[11px] text-[#aba69a]">線索</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#d4a962]">
                {snap.cluesFound}/{snap.totalClues}
              </div>
            </div>
            <div className="bg-[#1e2320] border border-[#39403c] p-2.5">
              <div className="text-[11px] text-[#aba69a]">隱藏證物</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#e6c473]">
                {collectiblesFound}/6
              </div>
            </div>
            <div className="bg-[#1e2320] border border-[#39403c] p-2.5">
              <div className="text-[11px] text-[#aba69a]">警戒</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#e0937a]">
                {snap.alertsTriggered}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {endingType === 'chapter_clear' && nextRoom && (
            <button
              type="button"
              onClick={() => onContinueNextLevel(nextRoom)}
              className="w-full py-3 min-h-[46px] bg-[#8f4c2f] hover:bg-[#a65a38] border border-[#c7865e]/60 text-[#f5efe4] text-sm font-medium tracking-wider cursor-pointer transition-colors"
            >
              前往第二關：地下排水網
            </button>
          )}

          {endingType === 'normal' && collectiblesFound < 6 && (
            <button
              type="button"
              onClick={onOpenCampaignMap}
              className="w-full py-3 min-h-[44px] bg-[#6e5124] hover:bg-[#85622c] border border-[#cfa55a] text-[#faf1dd] text-sm font-medium cursor-pointer transition-colors"
            >
              開啟戰役地圖尋找剩餘證物（解鎖真結局）
            </button>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className={`flex-1 py-3 min-h-[44px] border text-sm font-medium cursor-pointer transition-colors ${
                endingType === 'chapter_clear'
                  ? 'bg-[#222724] hover:bg-[#2d3330] border-[#444a46] text-[#d6d2c8]'
                  : 'bg-[#8f4c2f] hover:bg-[#a65a38] border-[#c7865e]/60 text-[#f5efe4]'
              }`}
            >
              再次挑戰
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="px-4 sm:px-5 py-3 min-h-[44px] bg-[#222724] hover:bg-[#2d3330] border border-[#444a46] text-[#ccc7ba] text-sm cursor-pointer transition-colors"
            >
              返回標題
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
