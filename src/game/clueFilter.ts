import { ALL_CAMPAIGN_CLUES, CAMPAIGN_ROOMS } from './campaignData';
import { CLUE_META } from './catalog';
import { ClueId, LevelId } from './types';
import { ALL_V7_CLUES } from './v7Reinforcement';

export type ClueLayerFilter = '全部' | '顯性' | '環境' | '隱藏' | '敘事';
export type ClueChapterScope = 'all' | 'current';

export function filterDiscoveredClues(params: {
  discoveredL1: readonly ClueId[];
  discoveredCampaign: readonly string[];
  layerFilter: ClueLayerFilter;
  chapterScope: ClueChapterScope;
  currentLevelId: LevelId;
}): {
  l1Clues: ClueId[];
  campaignClues: string[];
} {
  const { discoveredL1, discoveredCampaign, layerFilter, chapterScope, currentLevelId } = params;

  const l1Clues = discoveredL1.filter((cid) => {
    if (chapterScope === 'current' && currentLevelId !== 'L1') return false;
    const c = CLUE_META[cid];
    return Boolean(c && (layerFilter === '全部' || c.layer === layerFilter));
  });

  const campaignClues = discoveredCampaign.filter((cid) => {
    const c = ALL_V7_CLUES[cid] || ALL_CAMPAIGN_CLUES[cid];
    if (!c) return false;
    if (layerFilter !== '全部' && c.layer !== layerFilter) return false;
    if (chapterScope === 'current') {
      const clueLevel = CAMPAIGN_ROOMS[c.roomId]?.levelId;
      if (clueLevel !== currentLevelId) return false;
    }
    return true;
  });

  return { l1Clues, campaignClues };
}
