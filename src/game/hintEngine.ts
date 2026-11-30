import { CAMPAIGN_ITEMS_META, CAMPAIGN_ROOMS } from './campaignData';
import { GameState } from './types';
import { getMissingItemHintForRoom } from './v7Reinforcement';

export type HintTier = 1 | 2 | 3;

export interface ProgressiveHintResult {
  tier: HintTier;
  tierLabel: string;
  text: string;
  targetLabel?: string;
}

/**
 * Progressive tiered hint system (v7 Section 7.2):
 * Tier 1: Environmental cue (never spoils directly)
 * Tier 2: Target object / container pointer
 * Tier 3: Clear actionable direction (never auto-skips or solves the puzzle)
 */
export function getProgressiveHint(state: GameState, tier: HintTier): ProgressiveHintResult {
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
