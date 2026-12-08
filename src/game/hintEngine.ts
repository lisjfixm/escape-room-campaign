import { CAMPAIGN_ITEMS_META, CAMPAIGN_ROOMS } from './campaignData';
import {
  getLocalizedCampaignItem,
  getLocalizedCollectible,
  getLocalizedRoom,
  LanguageCode,
  t,
} from './i18n';
import { GameState } from './types';
import { getMissingItemHintForRoom } from './v7Reinforcement';
import { toSimplifiedChinese } from './zhConvert';

export type HintTier = 1 | 2 | 3;

export interface ProgressiveHintResult {
  tier: HintTier;
  tierLabel: string;
  text: string;
  targetLabel?: string;
}

function getEnglishOrJapaneseHint(
  state: GameState,
  tier: HintTier,
  lang: 'en' | 'ja',
): ProgressiveHintResult {
  const tierLabel =
    tier === 1
      ? t(lang, 'hud.hintTier1')
      : tier === 2
        ? t(lang, 'hud.hintTier2')
        : t(lang, 'hud.hintTier3');
  const roomId = state.currentRoom;
  const o = state.objects;

  if (roomId === 'room_01_cell') {
    if (o.metal_sliver === 'inplace' || o.mat === 'laid') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The straw mat on the east iron bunk curls slightly; the west cistern and south-wall brickwork also look disturbed.'
              : tier === 2
                ? 'Lift the iron cistern lid for the thin sliver, then roll up the straw mat to check beneath the bed board.'
                : 'Open the west cistern lid for the Thin Iron Sliver -> roll the straw mat -> pry the wooden bed board for half a key, and grab the wire hook from the south-wall seam.'
            : tier === 1
              ? '東側の鉄寝台の茣蓙がわずかにめくれ、西壁の鉄水槽と南壁のレンガ目地にも不自然な隙間がある。'
              : tier === 2
                ? '西壁の「鉄製水槽の蓋」から薄い鉄片を取り、茣蓙を巻いて寝台板の下を調べよう。'
                : '「鉄製水槽の蓋」から薄い鉄片を入手 → 茣蓙を巻く → 鉄片で寝台板をこじ開け折れた鍵を取り、南壁の目地から小鉄鉤を取ろう。',
        targetLabel: lang === 'en' ? 'Cistern & Straw Mat' : '鉄製水槽と茣蓙',
      };
    }
    if (o.cell_door === 'closed') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The meal slot on the cell door sits right beside the outer latch—a slim bent wire could reach it.'
              : tier === 2
                ? 'Slide open the north meal slot hatch, then select the Small Wire Hook to trip the exterior bolt.'
                : 'Open the Meal Slot Hatch -> select Small Wire Hook -> interact with the slot to unlock the cell door.'
            : tier === 1
              ? '鉄扉の配食口から外側の閂に届きそうだ。手元の細い針金鉤が役立つだろう。'
              : tier === 2
                ? '北壁の「配食口の小扉」を開け、南壁で見つけた小鉄鉤で外側の閂を払おう。'
                : '「配食口の小扉」を開く →「小さな鉄鉤」を選択して配食口へ使用すると鉄扉が開く。',
        targetLabel: lang === 'en' ? 'Meal Slot & Cell Door' : '配食口と独房鉄扉',
      };
    }
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? 'The cell door stands open—walk straight north into the Cellblock Corridor.'
          : '独房の鉄扉は開いている。北側の出入口からそのまま廊下へ進もう。',
      targetLabel: lang === 'en' ? 'Solitary Cell Door' : '独房の鉄扉',
    };
  }

  if (roomId === 'room_02_corridor') {
    if (o.half_key_2 === 'inplace') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'Something metallic glints beneath the corridor floor grate. Watch the patrol beam rhythm and use the wooden closet for cover.'
              : tier === 2
                ? 'Evade the patrol spotlight and pry open the corridor floor drain grate to retrieve the other key half.'
                : 'Approach the Floor Drain Grate to recover Broken Key (Handle), then combine both halves in your inventory. The east door leads to Block Storage.'
            : tier === 1
              ? '廊下床の側溝格子下に鈍い光が見える。巡回光の周期を見計らい、木製ロッカーに隠れながら調べよう。'
              : tier === 2
                ? '巡回光をかわして床の「側溝の鉄格子」を開き、折れた鍵の持ち手と麻縄を探そう。'
                : '「側溝の鉄格子」を開いて折れた鍵（持ち手）を回収し、所持品で二片を接合しよう。東扉は倉庫へ通じる。',
        targetLabel: lang === 'en' ? 'Floor Grate & East Storage' : '側溝格子と東側倉庫扉',
      };
    }
    if (o.board_padlock === 'locked' || o.guard_key === 'inplace') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The wall key board is secured by an old padlock; two broken brass halves in your inventory belong together.'
              : tier === 2
                ? 'Combine both broken key halves into the Joined Key and unlock the key-board padlock for the Guard Room Key.'
                : 'Combine both key halves -> use Joined Key on the Key-Board Padlock -> take the Guard Room Key for the far iron gate.'
            : tier === 1
              ? '壁の鍵盤は古い南京錠で閉じられている。所持品の折れた二片の鍵は合成できそうだ。'
              : tier === 2
                ? '二片の鍵を「接合した鍵」に合成し、南京錠を開けて看守詰所の鍵を入手しよう。'
                : '所持品で二片の鍵を合成 →「接合した鍵」で南京錠を解錠 →「看守詰所の鍵」を取り奥の鉄扉へ。',
        targetLabel: lang === 'en' ? 'Key-Board Padlock' : '鍵盤の南京錠',
      };
    }
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? 'You have the Guard Room Key! Unlock the far corridor gate for the Guard Duty Room, or visit the east storage branch for the first hidden relic.'
          : '看守詰所の鍵を入手済！奥の鉄扉を開けて看守詰所へ進むか、東側の倉庫で第1の隠し証拠品を回収しよう。',
      targetLabel: lang === 'en' ? 'Far Gate / Storage Door' : '奥の鉄扉／倉庫扉',
    };
  }

  if (roomId === 'room_03_guard') {
    if (o.key_locker === 'locked') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The wall key locker needs a 4-digit code. Check the filing cabinet drawer, CCTV monitor, and stair peephole clues.'
              : tier === 2
                ? 'Open the filing drawer and under-desk secret compartment to gather the code clues and guard keycard.'
                : 'Inspect the filing drawer and secret drawer, then enter 4729 on the Key Locker to claim the Main Gate Key and Master Key.'
            : tier === 1
              ? '壁の鍵ロッカーには4桁の暗証が必要だ。書庫の引き出し、監視盤、階段覗き穴の手掛かりを照合しよう。'
              : tier === 2
                ? '書庫の引き出しと机下隠し棚を開き、暗証手掛かりと看守カードキーを集めよう。'
                : '書庫と隠し棚を調べた後、鍵ロッカーへ 4729 を入力すると正門鍵とマスターキーが手に入る。',
        targetLabel: lang === 'en' ? 'Wall Key Locker & Filing Drawer' : '壁掛け鍵ロッカーと書庫',
      };
    }
    if (o.back_door === 'closed') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'With the locker keys secured, the north back-door card reader awaits a magnetic pass from this room.'
              : tier === 2
                ? 'Retrieve the Guard Keycard from the under-desk secret drawer and swipe it on the north back door.'
                : 'Select the Guard Keycard and use it on the Guard Room Back Door to enter the Exercise Yard.'
            : tier === 1
              ? '鍵ロッカーの重要鍵は揃った。北側裏口のカードリーダーに合う磁気カードが室内にあるはずだ。'
              : tier === 2
                ? '机下の隠し棚から「看守カードキー」を取り出し、北側の裏口リーダーへ使おう。'
                : '「看守カードキー」を選択し詰所の裏口を開けると運動場へ出られる。',
        targetLabel: lang === 'en' ? 'Guard Room Back Door' : '詰所の裏口',
      };
    }
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? 'The back door is unlocked—step straight into the Exercise Yard.'
          : '詰所の裏口は開いている。そのまま「運動場・塀際」へ進もう。',
      targetLabel: lang === 'en' ? 'Exercise Yard Entrance' : '運動場入口',
    };
  }

  if (roomId === 'room_04_yard') {
    if (o.toolbox === 'locked' || o.wire_cutter === 'inplace') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The watchtower searchlight sweeps slowly overhead; a locked toolbox beneath the tin shelter holds breaching tools.'
              : tier === 2
                ? 'Evade the spotlight and pry open the shelter toolbox for the wire cutters, heavy hook, and rope carabiner.'
                : 'Use the screwdriver from the guard room on the Shelter Toolbox to take Wire Cutters, then locate the wall breaker box.'
            : tier === 1
              ? '監視塔のサーチライトが上空を掃射している。トタン庇の下の工具箱に突破用の道具が入っていそうだ。'
              : tier === 2
                ? '光をかわし庇下の「工具箱」を開け、ワイヤーカッター・重鉄フック・留め金具を取り出そう。'
                : 'ドライバーで庇下の工具箱を開き「ワイヤーカッター」を回収し、塀際の遮断器ボックスを探そう。',
        targetLabel: lang === 'en' ? 'Shelter Toolbox' : '庇下の工具箱',
      };
    }
    if (o.breaker === 'on') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'High-voltage arcs still crackle along the north fence—find the wall cutoff box before touching the wire.'
              : tier === 2
                ? 'Move to the High-Voltage Breaker Box along the wall and throw the lever down.'
                : 'Pull the lever on the High-Voltage Breaker Box to kill the fence current, then cut through with Wire Cutters.'
            : tier === 1
              ? '北側の鉄条網にはまだ高圧電流が流れている。まずは電源を落とす遮断器を探そう。'
              : tier === 2
                ? '塀際の「高圧遮断器ボックス」へ近づき、レバーを下げて送電を止めよう。'
                : '遮断器レバーを下げて火花を止めれば、ワイヤーカッターで鉄条網や排水格子を切断できる。',
        targetLabel: lang === 'en' ? 'High-Voltage Breaker Box' : '高圧遮断器ボックス',
      };
    }
    if (o.fence === 'intact' && o.drain_grate === 'covered' && o.rope_hook_placed === 'none') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'Power is down. The wire fence, drain grille, or high wall ledge all offer a way past.'
              : tier === 2
                ? 'Select Wire Cutters to breach the north fence or drain grille, or assemble the Grappling Hook to scale the wall.'
                : 'Equip Wire Cutters and interact with the north Wire Fence to cut an opening into the Outer Gatehouse.'
            : tier === 1
              ? '高圧電流は消えた。鉄条網、排水格子、あるいは高塀の上部から突破できる。'
              : tier === 2
                ? '「ワイヤーカッター」で鉄条網か排水格子を切るか、鉤縄を組んで塀を越えよう。'
                : '「ワイヤーカッター」を選択して北側の鉄条網を切断すれば、正門衛兵所へ抜けられる。',
        targetLabel: lang === 'en' ? 'Perimeter Wire Fence' : '北側の鉄条網',
      };
    }
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? 'Your breach is open—pass straight north into the Outer Gatehouse.'
          : '突破口は開いた。北側の「正門衛兵所」へ進もう。',
      targetLabel: lang === 'en' ? 'Outer Gatehouse' : '正門衛兵所入口',
    };
  }

  if (roomId === 'room_05_gate') {
    if (o.key_slots !== 'inserted' || o.keypad !== 'unlocked') {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The gatehouse console requires both twin keyholes and the oxidized brass keypad; check the desk shift logbook.'
              : tier === 2
                ? 'Insert the Main Gate Key and Master Key into the twin keyholes, then enter the 4-digit logbook code.'
                : 'Insert both keys into the Twin Keyhole Console and enter 3405 on the Oxidized Brass Keypad to raise the gate and barrier.'
            : tier === 1
              ? '衛兵所には機構壁の二重鍵穴と酸化真鍮テンキーがあり、机の出入り台帳に解放式が記されている。'
              : tier === 2
                ? '二重鍵穴へ正門鍵とマスターキーを挿し、真鍮テンキーへ台帳の4桁コードを入力しよう。'
                : '二重鍵穴に二本の鍵を挿し、真鍮テンキーで 3405 を入力すれば外大門と遮断桿が開く。',
        targetLabel: lang === 'en' ? 'Twin Keyholes & Brass Keypad' : '二重鍵穴と真鍮テンキー',
      };
    }
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? 'The outer gate and barrier are raised! Exit to complete Chapter 1, or descend the drain hatch into L2 Underground Drainage.'
          : '外大門と遮断桿が完全に開いた！正門から第一章をクリアするか、点検口からL2地下排水網へ進もう。',
      targetLabel: lang === 'en' ? 'Outer Gate / Drain Hatch' : '外大門／排水点検口',
    };
  }

  // Campaign rooms (L1 branch, L2-L6, HIDDEN)
  const spec = CAMPAIGN_ROOMS[roomId];
  const mechDone = state.campaignObjects[`${roomId}__mech`] === 'active';
  const stashDone = state.campaignObjects[`${roomId}__stash`] === 'open';

  if (roomId === 'room_99_archive') {
    const placed = state.placedCollectibles.length;
    const owned = state.collectibles.length;
    if (placed < 6) {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'Empty slots remain along the six circular brass pedestals—each matches one chapter’s hidden relic.'
              : tier === 2
                ? `${placed}/6 relics placed (${owned}/6 recovered). Interact with each brass pedestal to set your relics in place.`
                : 'Approach all six brass pedestals to place your recovered relics (6/6), then activate the Central Archive Console for the True Ending.'
            : tier === 1
              ? '環状に並ぶ六つの真鍮台座にまだ空きがある。各章の隠し証拠品が一つずつ対応している。'
              : tier === 2
                ? `現在 ${placed}/6 種を設置済（所持 ${owned}/6 種）。各真鍮台座を調べて証拠品を収めよう。`
                : '六つの真鍮台座へ全証拠品（6/6）を収めた後、中央の「真相封印台」を起動すると真エンディングが開く。',
        targetLabel: lang === 'en' ? 'Six Brass Pedestals' : '六つの真鍮台座',
      };
    }
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? 'All six relics resonate in unison! Activate the Central Archive Console to unlock the 1984 True Ending.'
          : '六つの証拠品すべてが共鳴した！中央の「真相封印台」を起動して1984年事件の真エンディングを見届けよう。',
      targetLabel: lang === 'en' ? 'Central Archive Console' : '中央真相封印台',
    };
  }

  if (spec.collectibleId && !state.collectibles.includes(spec.collectibleId) && (!spec.mechanism || mechDone)) {
    const relic = getLocalizedCollectible(spec.collectibleId, lang);
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? tier === 1
            ? 'A faint brass gleam lingers in this branch area—a cross-chapter hidden relic waits here.'
            : tier === 2
              ? `Search the illuminated brass alcove in this room to claim "${relic.name}".`
              : `Approach the glowing pedestal and pick up "${relic.name}". Collecting all 6 unlocks the Secret Archive from L6 Main Gate.`
          : tier === 1
            ? 'この分岐区画には微かな真鍮の光沢が漂い、章を越える隠し証拠品が眠っている。'
            : tier === 2
              ? `室内の真鍮台座や隠し箱を調べ、「${relic.name}」を回収しよう。`
              : `光る台座へ近づいて「${relic.name}」を拾おう。全6種を集めるとL6大水門から封印資料室へ進める。`,
      targetLabel: relic.name,
    };
  }

  if (spec.stash && !stashDone) {
    const req = spec.stash.requiresItem;
    const hasReq = !req || state.campaignItems.includes(req);
    const needsMechFirst =
      (roomId === 'room_32_evidence' || roomId === 'room_55_office' || roomId === 'room_56_booth') && !mechDone;
    if (!needsMechFirst && hasReq) {
      const gives = spec.stash.givesItem
        ? getLocalizedCampaignItem(spec.stash.givesItem, lang).name
        : lang === 'en'
          ? 'a key item'
          : '重要アイテム';
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'A storage container tucked inside this room appears to hold a useful tool.'
              : tier === 2
                ? 'Inspect and open the room’s storage container to retrieve its contents.'
                : `Open the storage container here to collect "${gives}", needed for upcoming locks.`
            : tier === 1
              ? '部屋の隅にある収納容器の中に、先へ進むための道具が隠されていそうだ。'
              : tier === 2
                ? '室内の収納容器を調べて開け、中の道具を確認しよう。'
                : `収納容器を開いて「${gives}」を入手しよう。この先の仕掛け解除に必要となる。`,
        targetLabel: gives,
      };
    } else if (!needsMechFirst && req) {
      const reqMeta = CAMPAIGN_ITEMS_META[req];
      const reqName = getLocalizedCampaignItem(req, lang).name;
      const srcRoom = reqMeta ? getLocalizedRoom(reqMeta.sourceRoom, lang).name : '';
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The sealed container here cannot be forced bare-handed—you need a tool from another room.'
              : tier === 2
                ? `You need "${reqName}" before you can open this container.`
                : srcRoom
                  ? `Visit "${srcRoom}" to obtain "${reqName}", then return here to open the container.`
                  : `Retrieve "${reqName}" from an earlier room first.`
            : tier === 1
              ? 'この収納は固く閉じられており、別の部屋で手に入る道具が必要だ。'
              : tier === 2
                ? `開けるには先に「${reqName}」を入手する必要がある。`
                : srcRoom
                  ? `先に「${srcRoom}」で「${reqName}」を入手してから戻って開けよう。`
                  : `手前の部屋で「${reqName}」を探してから再度調べよう。`,
        targetLabel: reqName,
      };
    }
  }

  if (spec.mechanism && !mechDone) {
    const req = spec.mechanism.requiresItem;
    const hasReq = !req || state.campaignItems.includes(req);
    if (!hasReq && req) {
      const reqMeta = CAMPAIGN_ITEMS_META[req];
      const reqName = getLocalizedCampaignItem(req, lang).name;
      const srcRoom = reqMeta ? getLocalizedRoom(reqMeta.sourceRoom, lang).name : '';
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The primary mechanism here is missing an essential part or tool.'
              : tier === 2
                ? `Obtain "${reqName}" first in order to activate this mechanism.`
                : srcRoom
                  ? `Search "${srcRoom}" to collect "${reqName}", then return to operate the mechanism.`
                  : `Backtrack to find "${reqName}" first.`
            : tier === 1
              ? 'この部屋の主仕掛けは必要な部品や道具が欠けている。'
              : tier === 2
                ? `作動させるには先に「${reqName}」が必要だ。`
                : srcRoom
                  ? `「${srcRoom}」へ向かって「${reqName}」を回収し、戻って仕掛けを作動させよう。`
                  : `手前の部屋に戻って「${reqName}」を探そう。`,
        targetLabel: reqName,
      };
    }
    if (spec.mechanism.kind === 'keypad' && spec.mechanism.code) {
      return {
        tier,
        tierLabel,
        text:
          lang === 'en'
            ? tier === 1
              ? 'The 4-digit code for this keypad is hidden across environmental markings and clues from prior rooms.'
              : tier === 2
                ? 'Open your Clue Notebook [J] and cross-check dates, numbers, or scratched codes.'
                : `Interact with the room keypad and enter the 4-digit code (${spec.mechanism.code}) documented in the campaign clues.`
            : tier === 1
              ? 'この暗証錠の4桁は周囲の環境標記と手前の部屋の手掛かりに記されている。'
              : tier === 2
                ? '手掛かり手記 [J] を開き、日付や番号・刻字を照合しよう。'
                : `室内の暗証錠を操作し、手掛かりに記された4桁コード（${spec.mechanism.code}）を入力しよう。`,
        targetLabel: lang === 'en' ? 'Room Keypad' : '室内の暗証錠',
      };
    }
    return {
      tier,
      tierLabel,
      text:
        lang === 'en'
          ? tier === 1
            ? 'Look for the gleaming primary mechanism in this room—activating it unseals the way forward.'
            : tier === 2
              ? 'Walk up to the room’s primary mechanism and press Interact [E].'
              : 'Activate the primary mechanism directly; once active, the previously sealed exit opens.'
          : tier === 1
            ? '室内で微かに光を反射する主仕掛けを探そう。作動させれば次の道が開く。'
            : tier === 2
              ? '部屋の主仕掛けに近づき、操作キー [E] で動かそう。'
              : '主仕掛けを直接作動させれば、封鎖されていた出口の扉が開く。',
      targetLabel: lang === 'en' ? 'Primary Mechanism' : '主仕掛け',
    };
  }

  const nextConn =
    spec.connections.find((c) => !state.visitedRooms.includes(c.targetRoom)) || spec.connections[0];
  const nextName = nextConn
    ? getLocalizedRoom(nextConn.targetRoom, lang).name
    : lang === 'en'
      ? 'Next Room'
      : '次の部屋';
  return {
    tier,
    tierLabel,
    text:
      lang === 'en'
        ? tier === 1
          ? 'The main obstacle here is cleared. Check any remaining niches for lore, or advance through an adjoining door.'
          : tier === 2
            ? `Head toward "${nextName}", or inspect remaining wall niches and clues in this room.`
            : `Interact with the exit doorway leading to "${nextName}" to advance the campaign.`
        : tier === 1
          ? 'この区画の主仕掛けは解除済だ。残りの隠し枠で手掛かりを探すか、隣接する部屋へ進もう。'
          : tier === 2
            ? `出口から「${nextName}」へ進むか、室内の隠し枠と観察点を調べよう。`
            : `「${nextName}」へ通じる扉を操作してキャンペーンを先へ進めよう。`,
    targetLabel: nextName,
  };
}

/**
 * Progressive tiered hint system (v7 Section 7.2):
 * Tier 1: Environmental cue (never spoils directly)
 * Tier 2: Target object / container pointer
 * Tier 3: Clear actionable direction (never auto-skips or solves the puzzle)
 */
export function getProgressiveHint(
  state: GameState,
  tier: HintTier,
  lang: LanguageCode = 'zh-Hant',
): ProgressiveHintResult {
  if (lang === 'en' || lang === 'ja') {
    return getEnglishOrJapaneseHint(state, tier, lang);
  }
  if (lang === 'zh-Hans') {
    const trad = getProgressiveHint(state, tier, 'zh-Hant');
    return {
      ...trad,
      tierLabel: toSimplifiedChinese(trad.tierLabel),
      text: toSimplifiedChinese(trad.text),
      targetLabel: trad.targetLabel ? toSimplifiedChinese(trad.targetLabel) : undefined,
    };
  }

  const tierLabel =
    tier === 1 ? '一階・環境觀察提示' : tier === 2 ? '二階・目標物件提示' : '三階・行動方向指引';

  const roomId = state.currentRoom;
  const o = state.objects;

  // Bespoke L1 hints using exact ObjectStateMap keys
  if (roomId === 'room_01_cell') {
    if (o.metal_sliver === 'inplace' || o.mat === 'laid') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '牢房東側鐵床邊緣的草蓆略有捲翹，西牆鑄鐵水箱與南牆磚縫似乎都藏著東西。'
            : tier === 2
              ? '掀開西牆「鐵水箱蓋」取出薄鐵片，並捲起「草蓆」檢查舊木床板下方。'
              : '點擊西牆「鐵水箱蓋」取得「薄鐵片」→ 捲起「草蓆」→ 以薄鐵片撬開「舊木床板」取出半截鑰匙；並到南牆磚縫取小鐵鉤。',
        targetLabel: '鐵水箱與鐵床草蓆',
      };
    }
    if (o.cell_door === 'closed') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '牢房鐵門旁的遞食口似乎能伸手觸及門外鎖閂，留意手邊彎曲的金屬小工具。'
            : tier === 2
              ? '先拉開北牆的「遞食口小閘」，再用南牆取得的小鐵鉤勾開門外鎖閂。'
              : '點擊拉開「遞食口小閘」→ 選取「小鐵鉤」點擊遞食口撥開門外插銷，牢房鐵門便會敞開。',
        targetLabel: '遞食口小閘與牢房鐵門',
      };
    }
    return {
      tier,
      tierLabel,
      text: '牢房鐵門已經開啟，直接朝北側門洞走出即可進入走廊・梯間。',
      targetLabel: '牢房鐵門',
    };
  }

  if (roomId === 'room_02_corridor') {
    if (o.half_key_2 === 'inplace') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '走廊地面的鐵格板下方閃爍微光，移動時留意巡邏燈光節奏，必要時可躲入衣櫃。'
            : tier === 2
              ? '避開巡邏掃燈，掀開走廊地面的「地溝格板」尋找另一半斷鑰與麻繩。'
              : '走近地面「地溝格板」將其掀開取出後段斷鑰，再於道具欄將兩截斷鑰組合成拼合鑰匙；東側門另通監區儲藏室。',
        targetLabel: '地溝格板與東側儲藏室門',
      };
    }
    if (o.board_padlock === 'locked' || o.guard_key === 'inplace') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '牆上的鑰匙掛板被舊掛鎖鎖住，兩段斷裂的黃銅鑰匙在背包裡可以拼合。'
            : tier === 2
              ? '將兩截斷鑰合成「拼合鑰匙」，解開鑰匙板掛鎖後取走值班室鑰匙。'
              : '在背包合併兩截斷鑰 → 以「拼合鑰匙」開鎖取得「值班室鑰匙」→ 用於開啟走廊盡頭鐵門。',
        targetLabel: '鑰匙板掛鎖',
      };
    }
    return {
      tier,
      tierLabel,
      text: '已取得值班室鑰匙！開啟盡頭鐵門進入警衛值班室，亦可先由東側備品門進入儲藏室蒐集第一枚證物。',
      targetLabel: '盡頭鐵門／儲藏室門',
    };
  }

  if (roomId === 'room_03_guard') {
    if (o.key_locker === 'locked') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '牆上的鑰匙密碼櫃需要四位數密碼，可查閱檔案抽屜、監視器與桌下暗格線索。'
            : tier === 2
              ? '打開檔案抽屜與桌下暗格收集線索與鑰匙卡，對照南牆幾何符號邊數解開密碼櫃。'
              : '依序檢視檔案抽屜與桌下暗格，在「鑰匙櫃」輸入四位密碼（4729）即可取得大門鑰匙與萬用鑰匙。',
        targetLabel: '牆面鑰匙櫃與檔案抽屜',
      };
    }
    if (o.back_door === 'closed') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '鑰匙櫃的關鍵鑰匙與斷電圖已入手，後門讀卡器等待值班室內的磁卡感應。'
            : tier === 2
              ? '從值班桌下暗格取出「鑰匙卡」，對北側後門讀卡器使用。'
              : '選取「鑰匙卡」開啟值班室「後門」，即可進入放風場。',
        targetLabel: '值班室後門',
      };
    }
    return {
      tier,
      tierLabel,
      text: '值班室後門已開啟，直接穿過門洞前往「放風場・圍牆邊」。',
      targetLabel: '放風場入口',
    };
  }

  if (roomId === 'room_04_yard') {
    if (o.toolbox === 'locked' || o.wire_cutter === 'inplace') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '放風場上方瞭望台探照燈正緩慢掃描，棚下工具箱裡似乎鎖著破網器具。'
            : tier === 2
              ? '避開探照燈光束，開啟棚下「工具箱」取出絕緣鐵絲剪、鐵鉤與繩索扣。'
              : '利用警衛室取得的工具開啟棚下「工具箱」並帶走「鐵絲剪」，再尋找牆邊高壓斷電箱。',
        targetLabel: '棚下工具箱',
      };
    }
    if (o.breaker === 'on') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '北側鐵絲網仍竄動著高壓電弧，硬闖十分危險，先找出切斷電源的拉閘盒。'
            : tier === 2
              ? '走向場邊的「高壓斷電箱」，拉下閘刀切斷電網供電。'
              : '點擊「斷電箱」拉下閘刀熄滅電弧，隨後即可使用鐵絲剪剪開鐵絲網或排水溝。',
        targetLabel: '牆邊高壓斷電箱',
      };
    }
    if (o.fence === 'intact' && o.drain_grate === 'covered' && o.rope_hook_placed === 'none') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '高壓電弧已熄滅，鐵絲網、排水溝格柵或圍牆高處都能成為突破口。'
            : tier === 2
              ? '選取「鐵絲剪」剪開鐵絲網（或排水溝），亦可組裝繩索攀鉤翻牆。'
              : '裝備「鐵絲剪」對北側「鐵絲網」互動剪出缺口，即可穿入大門警衛亭。',
        targetLabel: '鐵絲網突破口',
      };
    }
    return {
      tier,
      tierLabel,
      text: '突破口已打通，直接穿行進入北側「大門警衛亭」。',
      targetLabel: '大門警衛亭入口',
    };
  }

  if (roomId === 'room_05_gate') {
    if (o.key_slots !== 'inserted' || o.keypad !== 'unlocked') {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '警衛亭內同時設有機構牆雙鑰孔與氧化黃銅密碼盤，登記簿記錄著放行號碼。'
            : tier === 2
              ? '將「大門鑰匙」與「萬用鑰匙」插入雙鑰孔，並在黃銅密碼盤輸入登記簿四位放行碼。'
              : '於機構牆「雙鑰孔」插齊兩把鑰匙，並在「黃銅密碼盤」輸入 3405，大閘與升降欄杆便會同步開啟。',
        targetLabel: '雙鑰孔與黃銅密碼盤',
      };
    }
    return {
      tier,
      tierLabel,
      text: '外大門柵門與升降欄杆已完全升起！可穿過大門完成第一關，或沿檢修口進入 L2 地下排水網繼續全戰役。',
      targetLabel: '外大門／集水井入口',
    };
  }

  // Campaign rooms (L1 branch, L2-L6, HIDDEN) using exact `${roomId}__mech` / `${roomId}__stash` keys
  const spec = CAMPAIGN_ROOMS[roomId];
  const mechKey = `${roomId}__mech`;
  const stashKey = `${roomId}__stash`;
  const mechDone = state.campaignObjects[mechKey] === 'active';
  const stashDone = state.campaignObjects[stashKey] === 'open';

  if (roomId === 'room_99_archive') {
    const placedCount = state.placedCollectibles.length;
    const ownedCount = state.collectibles.length;
    if (placedCount < 6) {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '六座環形黃銅展台仍留有空缺，每座展台對應一個章節的隱藏證物。'
            : tier === 2
              ? `目前已歸位 ${placedCount}/6 枚證物（持有 ${ownedCount}/6 枚），逐一點擊六座展台安放對應證物。`
              : '走近六座黃銅展台將持有的收集品全數安放歸位，完成 6/6 後再啟動中央「真相封存台」觸發真結局。',
        targetLabel: '六座黃銅展台',
      };
    }
    return {
      tier,
      tierLabel,
      text: '六枚信物已全數歸位共振！點擊中央「真相封存台」即可揭曉 1984 完整真相並觸發真結局。',
      targetLabel: '中央真相封存台',
    };
  }

  if (
    spec.collectibleId &&
    !state.collectibles.includes(spec.collectibleId) &&
    (!spec.mechanism || mechDone)
  ) {
    return {
      tier,
      tierLabel,
      text:
        tier === 1
          ? '此支線區域散發著微弱黃銅光澤，似乎藏有一枚跨越章節的隱藏證物。'
          : tier === 2
            ? '留意房間內的黃銅展座或暗匣，拾取這枚隱藏收集品。'
            : '走向發光展座點擊拾取隱藏收集品，集齊全部 6 枚後即可於 L6 港區大閘門開啟隱藏檔案室。',
      targetLabel: '隱藏收集品展座',
    };
  }

  if (spec.stash && !stashDone) {
    const req = spec.stash.requiresItem;
    const hasReq = !req || state.campaignItems.includes(req);
    const needsMechFirst =
      (roomId === 'room_32_evidence' || roomId === 'room_55_office' || roomId === 'room_56_booth') &&
      !mechDone;
    if (!needsMechFirst && hasReq) {
      const itemName = spec.stash.givesItem
        ? CAMPAIGN_ITEMS_META[spec.stash.givesItem]?.name || spec.stash.givesItem
        : '關鍵道具';
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? `房間一角擺著「${spec.stash.label}」，似乎留有可帶走的關鍵器具。`
            : tier === 2
              ? `檢查「${spec.stash.label}」並打開容器取出內部道具。`
              : `點擊開啟「${spec.stash.label}」取得「${itemName}」，它將用於解開後續機關。`,
        targetLabel: spec.stash.label,
      };
    } else if (!needsMechFirst && req) {
      const missingHint = getMissingItemHintForRoom(roomId, req);
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? `「${spec.stash.label}」被緊緊鎖住，看來需要其他房間的工具才能打開。`
            : tier === 2
              ? `開啟「${spec.stash.label}」前需要先取得「${CAMPAIGN_ITEMS_META[req]?.name || req}」。`
              : missingHint || `先前往其他房間取得「${CAMPAIGN_ITEMS_META[req]?.name || req}」後再回來開啟。`,
        targetLabel: spec.stash.label,
      };
    }
  }

  if (spec.mechanism && !mechDone) {
    const req = spec.mechanism.requiresItem;
    const hasReq = !req || state.campaignItems.includes(req);
    if (!hasReq && req) {
      const missingHint = getMissingItemHintForRoom(roomId, req);
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? `主機關「${spec.mechanism.label}」目前缺少必要配件或工具。`
            : tier === 2
              ? `需要先取得「${CAMPAIGN_ITEMS_META[req]?.name || req}」才能啟動此機關。`
              : missingHint || `請折返前面房間搜尋「${CAMPAIGN_ITEMS_META[req]?.name || req}」。`,
        targetLabel: spec.mechanism.label,
      };
    }
    if (spec.mechanism.kind === 'keypad' && spec.mechanism.code) {
      return {
        tier,
        tierLabel,
        text:
          tier === 1
            ? '此處密碼鎖的數字藏在周圍環境標記與前序房間的線索筆記中。'
            : tier === 2
              ? spec.mechanism.codeHint || '請翻閱筆記本核對日期、編號或刻痕數字。'
              : `對「${spec.mechanism.label}」互動並輸入四位密碼（參見筆記提示：${spec.mechanism.codeHint || spec.mechanism.code}）。`,
        targetLabel: spec.mechanism.label,
      };
    }
    return {
      tier,
      tierLabel,
      text:
        tier === 1
          ? '留意房間內帶有微弱反光的主要機關，啟動它即可打通下一段路徑。'
          : tier === 2
            ? `走近「${spec.mechanism.label}」並按下互動鍵操作。`
            : `直接互動啟動「${spec.mechanism.label}」，完成後即可穿過原本封鎖的出口門。`,
      targetLabel: spec.mechanism.label,
    };
  }

  const nextConn =
    spec.connections.find((c) => !state.visitedRooms.includes(c.targetRoom)) || spec.connections[0];
  const nextName = nextConn ? CAMPAIGN_ROOMS[nextConn.targetRoom]?.name || nextConn.label : '下一個房間';
  return {
    tier,
    tierLabel,
    text:
      tier === 1
        ? '本區域主要機關已經排除，四周暗格仍可探索補充線索，或直接前往相鄰房間。'
        : tier === 2
          ? `可朝出口前往「${nextName}」，或先檢查本房剩餘暗格與檢視點。`
          : `點擊「${nextConn?.label || nextName}」門洞推進戰役進度。`,
    targetLabel: nextName,
  };
}
