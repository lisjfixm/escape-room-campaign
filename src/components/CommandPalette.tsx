import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../game/i18nContext';
import {
  BookmarkIcon,
  CameraIcon,
  ChaptersIcon,
  CommandIcon,
  Cube3dIcon,
  DeductionIcon,
  StopwatchIcon,
  HintIcon,
  JournalIcon,
  MapIcon,
  MedalIcon,
  PulseIcon,
  SuspectMatrixIcon,
  TimelineIcon,
  NotePadIcon,
  UvLampIcon,
} from './Icons';
import { BrassRule, CornerBrackets, KeyCap } from './UiOrnament';
import { useModalFocusTrap } from './useModalFocusTrap';

export interface CommandAction {
  id: string;
  label: string;
  desc: string;
  shortcut?: string;
  icon: React.ReactNode;
  onRun: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onTriggerPulse: () => void;
  onToggleUvMode: () => void;
  onDropBookmark: () => void;
  onToggleTelemetry: () => void;
  onOpenDeduction: () => void;
  onOpenTimeline?: () => void;
  onOpenMatrix?: () => void;
  onOpenNotes?: () => void;
  onToggleSplitTimer: () => void;
  onEnterPhotoMode: () => void;
  onOpenAudit: () => void;
  onOpenAchievements: () => void;
  onOpenAssetGallery: () => void;
  onOpenMap: () => void;
  onOpenChapters: () => void;
  onRequestHint: () => void;
  onToggleCrouch: () => void;
  masteryPct: number;
  unlockedCount: number;
  totalAchievements: number;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onTriggerPulse,
  onToggleUvMode,
  onDropBookmark,
  onToggleTelemetry,
  onOpenDeduction,
  onOpenTimeline,
  onOpenMatrix,
  onOpenNotes,
  onToggleSplitTimer,
  onEnterPhotoMode,
  onOpenAudit,
  onOpenAchievements,
  onOpenAssetGallery,
  onOpenMap,
  onOpenChapters,
  onRequestHint,
  onToggleCrouch,
  masteryPct,
  unlockedCount,
  totalAchievements,
}) => {
  const { lang: language } = useI18n();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  useModalFocusTrap(dialogRef, open, 'command-palette');

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const copy = useMemo(() => {
    if (language === 'en') {
      return {
        title: 'Archival Command Palette',
        placeholder: 'Search tools, views, or shortcuts...',
        controlsTitle: 'Field Controls Reference',
        controlsLine: 'WASD Move · Shift Sprint · C Crouch · Z/RMB Zoom · U UV Light · B Bookmark · T Pulse · P Photo · Tab Palette',
        empty: 'No matching command.',
        mastery: `Mastery ${masteryPct}%`,
        medals: `${unlockedCount}/${totalAchievements} Medals`,
        actions: [
          { id: 'pulse', label: 'Forensic Sonar Pulse', desc: 'Sweep a 3D brass ring to reveal nearby hidden niches & clues', shortcut: 'T' },
          { id: 'uv', label: 'Toggle 365nm UV Blacklight', desc: 'Switch handheld flashlight between Warm Tungsten and UV Forensic beam', shortcut: 'U' },
          { id: 'bookmark', label: 'Pin Field Investigation Bookmark', desc: 'Record current room & compass bearing for instant recall in Notebook', shortcut: 'B' },
          { id: 'photo', label: 'Photo Mode', desc: 'Hide HUD, toggle 3x3 grid & film filters, capture PNG screenshot', shortcut: 'P' },
          { id: 'gallery', label: '3D Model Craft Gallery (32 Models)', desc: 'Inspect v1.5.0 animated 3D props with Exploded View & wireframe' },
          { id: 'deduction', label: '1984 Case Deduction Corkboard', desc: 'Inspect chapter links, relic pins & Sealed Archive progress' },
          { id: 'timeline', label: '1984 Case Chronology Timeline', desc: 'Review declassified dates & historical milestones across all 7 chapters' },
          { id: 'matrix', label: '1984 Suspect & Evidence Matrix', desc: 'Cross-reference the 5 key blackout figures & verification status' },
          { id: 'notes', label: 'Detective Field Scratchpad', desc: 'Jot down door codes, cipher notes & pinned observations' },
          { id: 'split', label: 'Toggle Speedrun Split Timer', desc: 'Show or hide compact chapter split timer & projected Rank (S/A/B/C)', shortcut: 'F4' },
          { id: 'audit', label: '47-Room Audit & Field Bookmarks', desc: 'Inspect remaining clues, niches, relics & pinned room waypoints', shortcut: 'J' },
          { id: 'achievements', label: 'Achievements Dossier', desc: `Filter and track all ${totalAchievements} medals across 5 categories` },
          { id: 'crouch', label: 'Toggle Crouch Stance', desc: 'Lower eye height to 1.05m for low-angle floor & bed inspection', shortcut: 'C' },
          { id: 'hint', label: 'Progressive Field Hint', desc: 'Receive a calibrated 3-tier clue nudge for your current room', shortcut: 'I' },
          { id: 'map', label: 'Vintage Campaign Map', desc: 'Open interactive 7-chapter architectural blueprint', shortcut: 'J' },
          { id: 'chapters', label: 'Chapter Select', desc: 'Jump between unlocked chapters or review branch relics' },
          { id: 'telemetry', label: 'Toggle Performance Telemetry Strip', desc: 'Show or hide compact FPS, Draw Calls & Triangle counter', shortcut: 'F3' },
        ],
      };
    }
    if (language === 'ja') {
      return {
        title: 'アーカイブ・コマンドパレット',
        placeholder: 'コマンドや機能を検索...',
        controlsTitle: '操作リファレンス',
        controlsLine: 'WASD 移動 · Shift ダッシュ · C しゃがみ · U 紫外線灯 · B しおり · T パルス · P 撮影 · Tab 指令',
        empty: '一致するコマンドがありません。',
        mastery: `達成率 ${masteryPct}%`,
        medals: `勲章 ${unlockedCount}/${totalAchievements}`,
        actions: [
          { id: 'pulse', label: '3D 鑑識パルススキャン', desc: '周囲の隠し収納や手掛かりを3Dソナーで探知', shortcut: 'T' },
          { id: 'uv', label: '365nm UV 紫外線ライト切替', desc: '懐中電灯を暖色タングステンと紫外線鑑識モードで切替', shortcut: 'U' },
          { id: 'bookmark', label: '現場調査ブックマーク記録', desc: '現在部屋と方位を記録しノートから瞬時に帰還', shortcut: 'B' },
          { id: 'photo', label: 'フォトモード', desc: 'HUD非表示・三分割線・フィルムフィルター・PNG撮影', shortcut: 'P' },
          { id: 'gallery', label: '3Dモデル展覧室（全32種）', desc: 'v1.5.0動的3D造形を分解表示・ワイヤーフレームで鑑賞' },
          { id: 'deduction', label: '1984 事件推演コルクボード', desc: '全7章と6証拠の相関図を俯瞰し各章へ即移動' },
          { id: 'timeline', label: '1984 事件時系列タイムライン', desc: '7章に跨る機密解除済みの歴史年表を確認' },
          { id: 'matrix', label: '1984 重要人物・証拠マトリクス', desc: '5名の主要関係者と証拠照合ステータスを一覧確認' },
          { id: 'notes', label: '現場調査メモ帳', desc: '暗証番号や暗号の推理メモを永続保存' },
          { id: 'split', label: '速通チャプタータイマー切替', desc: '区間タイムと予測ランク（S/A/B/C）の表示を切替', shortcut: 'F4' },
          { id: 'audit', label: '全47室監査＆ブックマーク', desc: '未発見手掛かり・暗格・証拠・保存地点を確認', shortcut: 'J' },
          { id: 'achievements', label: '実績・勲章アーカイブ', desc: `全${totalAchievements}種の勲章をカテゴリ別に閲覧` },
          { id: 'crouch', label: 'しゃがみ姿勢の切替', desc: '視点高度を1.05mに下げ低所を精査', shortcut: 'C' },
          { id: 'hint', label: '段階ヒントを表示', desc: '現在部屋の3段階ヒントを受信', shortcut: 'I' },
          { id: 'map', label: '全章キャンペーン地図', desc: '7章47室の設計図を開く', shortcut: 'J' },
          { id: 'chapters', label: 'チャプター選択', desc: '各章の開始地点や進捗を切替' },
          { id: 'telemetry', label: 'パフォーマンス計測バー切替', desc: 'FPS・Draw Call・ポリゴン数の表示を切替', shortcut: 'F3' },
        ],
      };
    }
    if (language === 'zh-Hans') {
      return {
        title: '档案馆快速指令面板',
        placeholder: '搜索工具、视图或快捷键...',
        controlsTitle: '操作快捷键速查',
        controlsLine: 'WASD 移动 · Shift 冲刺 · C 蹲下 · U 紫外灯 · B 书签 · T 脉冲 · P 拍照 · I 提示 · Tab 指令',
        empty: '未找到匹配的指令。',
        mastery: `战役精通 ${masteryPct}%`,
        medals: `勋章 ${unlockedCount}/${totalAchievements}`,
        actions: [
          { id: 'pulse', label: '启动 3D 鉴识脉冲扫描', desc: '释放黄铜声纳环探测附近未发现线索与暗格', shortcut: 'T' },
          { id: 'uv', label: '切换 365nm UV 紫外鉴识灯', desc: '在暖钨丝光与 365nm 紫外荧光灯之间切换手持手电筒', shortcut: 'U' },
          { id: 'bookmark', label: '标记当前位置现场书签', desc: '记录目前房间与罗盘方位，便于在档案中一键返回', shortcut: 'B' },
          { id: 'photo', label: '进入摄影拍照模式', desc: '隐藏 HUD、开启三分构图与胶片滤镜并导出 PNG', shortcut: 'P' },
          { id: 'gallery', label: '3D 精细模型展厅（32 款）', desc: '实时动画、爆炸分解视图与线框模式鉴赏 v1.5.0 3D 造形' },
          { id: 'deduction', label: '开启 1984 案件线索推演板', desc: '以丝线关联图检视七章进度、六枚证物与档案室真相' },
          { id: 'timeline', label: '开启 1984 案件时序档案轴', desc: '依时间轴检视七章历史事件与机密解封进度' },
          { id: 'matrix', label: '开启 1984 关键人物与证据矩阵', desc: '交叉比对五名核心关系人档案与章节核验进度' },
          { id: 'notes', label: '开启侦探调查便笺', desc: '随时记录门锁密码、墙面暗码与置顶推理笔记' },
          { id: 'split', label: '切换速通分段计时器', desc: '显示或隐藏章节速通计时与实时战役评级（S/A/B/C）', shortcut: 'F4' },
          { id: 'audit', label: '47 房完成度审计与书签', desc: '查看全七章各房间剩余线索、暗格、证物与已存书签', shortcut: 'J' },
          { id: 'achievements', label: '成就勋章档案', desc: `按分类筛选并检视全部 ${totalAchievements} 枚战役勋章` },
          { id: 'crouch', label: '切换蹲下探索姿态', desc: '视线降至 1.05m，方便检查床底与地栅暗格', shortcut: 'C' },
          { id: 'hint', label: '获取渐进式提示', desc: '依据当前房间状态提供三层级不剧透引导', shortcut: 'I' },
          { id: 'map', label: '开启复古战役总图', desc: '查看七章四十七房连通蓝图与快速传送', shortcut: 'J' },
          { id: 'chapters', label: '章节选择目录', desc: '切换章节起点或检视支线证物收集进度' },
          { id: 'telemetry', label: '切换实时性能遥测微条', desc: '显示或隐藏 FPS、Draw Calls 与三角面数统计', shortcut: 'F3' },
        ],
      };
    }
    return {
      title: '檔案館快速指令面板',
      placeholder: '搜尋工具、視圖或快捷鍵...',
      controlsTitle: '操作快捷鍵速查',
      controlsLine: 'WASD 移動 · Shift 衝刺 · C 蹲下 · U 紫外燈 · B 書籤 · T 脈衝 · P 拍照 · I 提示 · Tab 指令',
      empty: '找不到符合的指令。',
      mastery: `戰役精通 ${masteryPct}%`,
      medals: `勳章 ${unlockedCount}/${totalAchievements}`,
      actions: [
        { id: 'pulse', label: '啟動 3D 鑑識脈衝掃描', desc: '釋放黃銅聲納環探測附近未發現線索與暗格', shortcut: 'T' },
        { id: 'uv', label: '切換 365nm UV 紫外鑑識燈', desc: '於暖鎢絲光與 365nm 紫外螢光燈之間切換手持手電筒', shortcut: 'U' },
        { id: 'bookmark', label: '標記目前位置現場書籤', desc: '記錄當前房間與羅盤方位，便於在檔案中一鍵返回', shortcut: 'B' },
        { id: 'photo', label: '進入攝影拍照模式', desc: '隱藏 HUD、開啟三分構圖與膠片濾鏡並匯出 PNG', shortcut: 'P' },
        { id: 'gallery', label: '3D 精細模型展廳（32 款）', desc: '即時動畫、爆炸分解視圖與線框模式鑑賞 v1.5.0 3D 造形' },
        { id: 'deduction', label: '開啟 1984 案件線索推演板', desc: '以絲線關聯圖檢視七章進度、六枚證物與檔案室真相' },
        { id: 'timeline', label: '開啟 1984 案件時序檔案軸', desc: '依時間軸檢視七章歷史事件與機密解封進度' },
        { id: 'matrix', label: '開啟 1984 關鍵人物與證據矩陣', desc: '交叉比對五名核心關係人檔案與章節核驗進度' },
        { id: 'notes', label: '開啟偵探調查便箋', desc: '隨時記錄門鎖密碼、牆面暗碼與置頂推理筆記' },
        { id: 'split', label: '切換速通分段計時器', desc: '顯示或隱藏章節速通計時與即時戰役評級（S/A/B/C）', shortcut: 'F4' },
        { id: 'audit', label: '47 房完成度審計與書籤', desc: '檢視全七章各房間剩餘線索、暗格、證物與已存書籤', shortcut: 'J' },
        { id: 'achievements', label: '成就勳章檔案', desc: `依分類篩選並檢視全部 ${totalAchievements} 枚戰役勳章` },
        { id: 'crouch', label: '切換蹲下探索姿態', desc: '視線降至 1.05m，方便檢查床底與地柵暗格', shortcut: 'C' },
        { id: 'hint', label: '取得漸進式提示', desc: '依據目前房間狀態提供三層級不劇透引導', shortcut: 'I' },
        { id: 'map', label: '開啟復古戰役總圖', desc: '檢視七章四十七房連通藍圖與快速傳送', shortcut: 'J' },
        { id: 'chapters', label: '章節選擇目錄', desc: '切換章節起點或檢視支線證物蒐集進度' },
        { id: 'telemetry', label: '切換即時效能遙測微條', desc: '顯示或隱藏 FPS、Draw Calls 與三角面數統計', shortcut: 'F3' },
      ],
    };
  }, [language, masteryPct, unlockedCount, totalAchievements]);

  const actions: CommandAction[] = useMemo(() => {
    const runners: Record<string, { icon: React.ReactNode; onRun: () => void }> = {
      pulse: { icon: <PulseIcon className="w-4 h-4 text-[#e5be70]" />, onRun: onTriggerPulse },
      uv: { icon: <UvLampIcon className="w-4 h-4 text-[#b892ff]" />, onRun: onToggleUvMode },
      bookmark: { icon: <BookmarkIcon className="w-4 h-4 text-[#e5be70]" />, onRun: onDropBookmark },
      photo: { icon: <CameraIcon className="w-4 h-4 text-[#d5c7a8]" />, onRun: onEnterPhotoMode },
      gallery: { icon: <Cube3dIcon className="w-4 h-4 text-[#9cc6e0]" />, onRun: onOpenAssetGallery },
      deduction: { icon: <DeductionIcon className="w-4 h-4 text-[#e5be70]" />, onRun: onOpenDeduction },
      timeline: { icon: <TimelineIcon className="w-4 h-4 text-[#e5be70]" />, onRun: () => onOpenTimeline?.() },
      matrix: { icon: <SuspectMatrixIcon className="w-4 h-4 text-[#8fd4a4]" />, onRun: () => onOpenMatrix?.() },
      notes: { icon: <NotePadIcon className="w-4 h-4 text-[#9cc6e0]" />, onRun: () => onOpenNotes?.() },
      split: { icon: <StopwatchIcon className="w-4 h-4 text-[#8fd4a4]" />, onRun: onToggleSplitTimer },
      audit: { icon: <JournalIcon />, onRun: onOpenAudit },
      achievements: { icon: <MedalIcon className="w-4 h-4 text-[#e8c273]" />, onRun: onOpenAchievements },
      crouch: { icon: <CommandIcon className="w-4 h-4 text-[#b5c2b9]" />, onRun: onToggleCrouch },
      hint: { icon: <HintIcon className="w-4 h-4 text-[#e5be70]" />, onRun: onRequestHint },
      map: { icon: <MapIcon className="w-4 h-4 text-[#d1a95e]" />, onRun: onOpenMap },
      chapters: { icon: <ChaptersIcon className="w-4 h-4 text-[#d1a95e]" />, onRun: onOpenChapters },
      telemetry: { icon: <CommandIcon className="w-4 h-4 text-[#8fd4a4]" />, onRun: onToggleTelemetry },
    };
    return copy.actions.map((a) => ({
      ...a,
      icon: runners[a.id].icon,
      onRun: runners[a.id].onRun,
    }));
  }, [
    copy.actions,
    onTriggerPulse,
    onToggleUvMode,
    onDropBookmark,
    onEnterPhotoMode,
    onOpenAssetGallery,
    onOpenAudit,
    onOpenAchievements,
    onToggleCrouch,
    onRequestHint,
    onOpenMap,
    onOpenChapters,
    onToggleTelemetry,
    onOpenDeduction,
    onOpenTimeline,
    onOpenMatrix,
    onOpenNotes,
    onToggleSplitTimer,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.id.toLowerCase().includes(q) ||
        a.label.toLowerCase().includes(q) ||
        a.desc.toLowerCase().includes(q) ||
        (a.shortcut && a.shortcut.toLowerCase().includes(q)),
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const runAction = (action: CommandAction | undefined) => {
    if (!action) return;
    onClose();
    action.onRun();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            runAction(filtered[selectedIdx]);
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            e.nativeEvent.stopImmediatePropagation();
            onClose();
          }
        }}
        className="relative w-full max-w-xl archival-plate-brass text-[#eee8da] p-4 sm:p-5 flex flex-col gap-3 shadow-[0_24px_64px_rgba(0,0,0,0.85)] focus:outline-none"
      >
        <CornerBrackets size={10} color="#cfa358" rivets inset={4} />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CommandIcon className="w-4 h-4 text-[#e2b86b]" />
            <h2 className="font-display-serif text-base sm:text-lg font-semibold text-[#f7f0e1]">
              {copy.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#c8ba98]">
            <span>{copy.mastery}</span>
            <span aria-hidden="true" className="text-[#5e5544]">·</span>
            <span>{copy.medals}</span>
          </div>
        </div>

        <BrassRule />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={copy.placeholder}
          className="w-full px-3.5 py-2.5 bg-[#0e1210] border border-[#3d443f] focus:border-[#d5a95c] focus:outline-none text-sm text-[#f4eee0] placeholder:text-[#7c786e]"
        />

        <div className="max-h-[340px] overflow-y-auto prison-scroll flex flex-col gap-1 pr-1">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#9b968a]">{copy.empty}</div>
          ) : (
            filtered.map((action, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={action.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => runAction(action)}
                  className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-3 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#212925] border-[#c8a057] text-[#faf3e2]'
                      : 'bg-[#121614]/80 border-[#282e2a] text-[#d6d0c2] hover:bg-[#191f1c]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0">{action.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-medium truncate">{action.label}</div>
                      <div className="text-[11px] text-[#9b968a] truncate">{action.desc}</div>
                    </div>
                  </div>
                  {action.shortcut && (
                    <span className="shrink-0">
                      <KeyCap>{action.shortcut}</KeyCap>
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="pt-2 border-t border-[#2d332f] text-[10.5px] text-[#9c978a] flex flex-col gap-1">
          <div className="font-mono-tabular text-[#c8a769] uppercase tracking-wider">
            {copy.controlsTitle}
          </div>
          <div className="leading-relaxed">{copy.controlsLine}</div>
        </div>
      </div>
    </div>
  );
};
