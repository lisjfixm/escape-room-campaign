import React, { createContext, useContext, useMemo } from 'react';
import {
  getLocalizedCampaignItem,
  getLocalizedClueLayer,
  getLocalizedCollectible,
  getLocalizedItem,
  getLocalizedL1Clue,
  getLocalizedLevel,
  getLocalizedObjective,
  getLocalizedRoom,
  LanguageCode,
  localizeDynamicText,
  t as translateKey,
  UiKey,
} from './i18n';
import { ClueId, CollectibleId, GameState, ItemId, LevelId, RoomId } from './types';

export interface I18nContextValue {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (key: UiKey, vars?: Record<string, string | number>) => string;
  levelText: (levelId: LevelId) => ReturnType<typeof getLocalizedLevel>;
  roomText: (roomId: RoomId) => ReturnType<typeof getLocalizedRoom>;
  itemText: (itemId: ItemId) => ReturnType<typeof getLocalizedItem>;
  campaignItemText: (itemId: string) => ReturnType<typeof getLocalizedCampaignItem>;
  collectibleText: (id: CollectibleId) => ReturnType<typeof getLocalizedCollectible>;
  l1ClueText: (id: ClueId) => ReturnType<typeof getLocalizedL1Clue>;
  layerLabel: (layer: '顯性' | '環境' | '隱藏' | '敘事') => string;
  localizeText: (text: string) => string;
  objectiveText: (state: GameState) => string;
}

const defaultValue: I18nContextValue = {
  lang: 'zh-Hant',
  setLang: () => {},
  t: (key, vars) => translateKey('zh-Hant', key, vars),
  levelText: (id) => getLocalizedLevel(id, 'zh-Hant'),
  roomText: (id) => getLocalizedRoom(id, 'zh-Hant'),
  itemText: (id) => getLocalizedItem(id, 'zh-Hant'),
  campaignItemText: (id) => getLocalizedCampaignItem(id, 'zh-Hant'),
  collectibleText: (id) => getLocalizedCollectible(id, 'zh-Hant'),
  l1ClueText: (id) => getLocalizedL1Clue(id, 'zh-Hant'),
  layerLabel: (layer) => getLocalizedClueLayer(layer, 'zh-Hant'),
  localizeText: (text) => text,
  objectiveText: (state) => getLocalizedObjective(state, 'zh-Hant'),
};

const I18nContext = createContext<I18nContextValue>(defaultValue);

export const I18nProvider: React.FC<{
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  children: React.ReactNode;
}> = ({ lang, onChangeLang, children }) => {
  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang: onChangeLang,
      t: (key, vars) => translateKey(lang, key, vars),
      levelText: (id) => getLocalizedLevel(id, lang),
      roomText: (id) => getLocalizedRoom(id, lang),
      itemText: (id) => getLocalizedItem(id, lang),
      campaignItemText: (id) => getLocalizedCampaignItem(id, lang),
      collectibleText: (id) => getLocalizedCollectible(id, lang),
      l1ClueText: (id) => getLocalizedL1Clue(id, lang),
      layerLabel: (layer) => getLocalizedClueLayer(layer, lang),
      localizeText: (text) => localizeDynamicText(text, lang),
      objectiveText: (state) => getLocalizedObjective(state, lang),
    }),
    [lang, onChangeLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
