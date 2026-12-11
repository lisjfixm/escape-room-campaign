import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useI18n } from '../game/i18nContext';
import { createMaterialLibrary } from '../engine/materials';
import { createBreakerBoxRig, createValveWheelRig } from '../engine/campaignProps';
import {
  createArchiveOrreryChandelier,
  createCastIronRadiator,
  createEvidencePinboard,
  createHandheldFlashlightViewmodel,
  createHarborBollardRopeCoil,
  createSewerPipeManifold,
} from '../engine/v8ModelCraft';
import {
  createCelestialArchiveGlobe,
  createIndustrialExhaustFan,
  createPendulumWallClock,
  createRailwaySignalLantern,
  createReelToReelRecorder,
  createVintagePayphoneBox,
} from '../engine/v9ModelCraft';
import { measureObject3DTriangles } from '../engine/modular3dKit';
import { disposeRoomGeometries } from '../engine/roomHelpers';
import {
  createBrassBarometer,
  createCipherRotorMachine,
  createForensicMicroscope,
  createRailwayTelegraphSounder,
  createSluiceGearbox,
  createVintagePostbox,
} from '../engine/v10ModelCraft';
import {
  createMicrofilmReader,
  createPrisonAlarmBell,
  createSewerPistonPump,
  createTownGasLampPost,
  createTrainBoilerGaugeCluster,
  createVintageTypewriter,
} from '../engine/v11ModelCraft';
import {
  createHarborRadarConsole,
  createPrecinctPolygraphMachine,
  createPrisonSearchlightTurret,
  createSewerTurbineGenerator,
  createTownClockworkWeathervane,
  createTrainSignalSemaphore,
} from '../engine/v12ModelCraft';
import { BlueprintIcon, CameraIcon, CinemaOrbitIcon, Cube3dIcon, ExplodeIcon, XRayIcon } from './Icons';
import { BrassRule, CornerBrackets } from './UiOrnament';
import { useModalFocusTrap } from './useModalFocusTrap';

type GalleryModelId =
  | 'radar_console'
  | 'polygraph'
  | 'semaphore'
  | 'turbine'
  | 'weathervane'
  | 'searchlight'
  | 'microfilm'
  | 'alarm_bell'
  | 'piston_pump'
  | 'gas_lamp'
  | 'typewriter'
  | 'boiler_gauge'
  | 'cipher'
  | 'microscope'
  | 'gearbox'
  | 'barometer'
  | 'telegraph'
  | 'postbox'
  | 'orrery'
  | 'globe'
  | 'clock'
  | 'recorder'
  | 'fan'
  | 'lantern'
  | 'payphone'
  | 'flashlight'
  | 'valve'
  | 'breaker'
  | 'radiator'
  | 'manifold'
  | 'pinboard'
  | 'bollard';

type GalleryCategory = 'all' | 'v15' | 'v14' | 'v13' | 'v12' | 'v11';
type LightPreset = 'warm' | 'moon' | 'spot';

interface ModelGalleryModalProps {
  open: boolean;
  onClose: () => void;
  onToggleXRay?: () => void;
  onToggleBlueprint?: () => void;
  onToggleCinemaOrbit?: () => void;
  onCaptureSnapshot?: () => void;
  onSelectModel?: (id: string) => void;
}

export const ModelGalleryModal: React.FC<ModelGalleryModalProps> = ({
  open,
  onClose,
  onToggleXRay,
  onToggleBlueprint,
  onToggleCinemaOrbit,
  onCaptureSnapshot,
  onSelectModel,
}) => {
  const { lang: language } = useI18n();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const [selectedId, setSelectedId] = useState<GalleryModelId>('radar_console');
  const [category, setCategory] = useState<GalleryCategory>('all');
  const [wireframe, setWireframe] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [xray, setXray] = useState(false);
  const [blueprint, setBlueprint] = useState(false);
  const [cinemaOrbit, setCinemaOrbit] = useState(false);
  const [lightPreset, setLightPreset] = useState<LightPreset>('warm');
  const [spinSpeed, setSpinSpeed] = useState<0 | 1 | 2>(1);
  const [resetSignal, setResetSignal] = useState(0);
  const [stats, setStats] = useState<{ tris: number; meshes: number }>({ tris: 0, meshes: 0 });
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const wireframeRef = useRef(wireframe);
  wireframeRef.current = wireframe;
  const explodedRef = useRef(exploded);
  explodedRef.current = exploded;
  const xrayRef = useRef(xray);
  xrayRef.current = xray;
  const blueprintRef = useRef(blueprint);
  blueprintRef.current = blueprint;
  const cinemaOrbitRef = useRef(cinemaOrbit);
  cinemaOrbitRef.current = cinemaOrbit;
  const lightPresetRef = useRef(lightPreset);
  lightPresetRef.current = lightPreset;
  const spinSpeedRef = useRef(spinSpeed);
  spinSpeedRef.current = spinSpeed;

  useModalFocusTrap(dialogRef, open, 'model-gallery');

  const catalog = useMemo(() => {
    const pick = (zhHant: string, zhHans: string, en: string, ja: string) =>
      language === 'en' ? en : language === 'ja' ? ja : language === 'zh-Hans' ? zhHans : zhHant;
    return [
      { id: 'radar_console' as const, cat: 'v15' as const, name: pick('L6/檔案室 港務 CRT 雷達終端', 'L6/档案室 港务 CRT 雷达终端', 'Harbor CRT Radar Console', '港湾CRTレーダー端末'), chapter: 'L6 · v1.5' },
      { id: 'polygraph' as const, cat: 'v15' as const, name: pick('L4 警署紅木多道測謊機', 'L4 警署红木多道测谎机', 'Precinct Analog Polygraph', '警察署ポリグラフ測定機'), chapter: 'L4 · v1.5' },
      { id: 'semaphore' as const, cat: 'v15' as const, name: pick('L5 貨運列車機械臂信號機', 'L5 货运列车机械臂信号机', 'Railway Signal Semaphore', '鉄道機械式腕木信号機'), chapter: 'L5 · v1.5' },
      { id: 'turbine' as const, cat: 'v15' as const, name: pick('L2 下水道水力渦輪發電機', 'L2 下水道水力涡轮发电机', 'Sewer Hydro Turbine Dynamo', '下水水力タービン発電機'), chapter: 'L2 · v1.5' },
      { id: 'weathervane' as const, cat: 'v15' as const, name: pick('L3 海霧鎮發條風速風向儀', 'L3 海雾镇发条风速风向仪', 'Clockwork Wind Weathervane', '機械式風見鶏・風速計'), chapter: 'L3 · v1.5' },
      { id: 'searchlight' as const, cat: 'v15' as const, name: pick('L1 監獄瞭望塔雙軸探照燈', 'L1 监狱瞭望塔双轴探照灯', 'Watchtower Searchlight Turret', '監視塔二軸サーチライト'), chapter: 'L1 · v1.5' },
      { id: 'microfilm' as const, cat: 'v14' as const, name: pick('L6/檔案室 1984 微縮膠片閱讀機', 'L6/档案室 1984 微缩胶片阅读机', '1984 Microfilm Reader', '1984年式マイクロフィルム閲覧機'), chapter: 'L6 · v1.4' },
      { id: 'typewriter' as const, cat: 'v14' as const, name: pick('L4 警署紅木機械打字機', 'L4 警署红木机械打字机', 'Vintage Precinct Typewriter', '警察署機械式タイプライター'), chapter: 'L4 · v1.4' },
      { id: 'boiler_gauge' as const, cat: 'v14' as const, name: pick('L5 貨運列車三連鍋爐壓力錶', 'L5 货运列车三连锅炉压力表', 'Train Boiler Gauge Cluster', '貨物列車三連ボイラー圧力計'), chapter: 'L5 · v1.4' },
      { id: 'piston_pump' as const, cat: 'v14' as const, name: pick('L2 下水道曲軸活塞抽水泵', 'L2 下水道曲轴活塞抽水泵', 'Sewer Crank Piston Pump', '下水ピストン排水ポンプ'), chapter: 'L2 · v1.4' },
      { id: 'gas_lamp' as const, cat: 'v14' as const, name: pick('L3 銅綠鑄鐵煤氣街燈', 'L3 铜绿铸铁煤气街灯', 'Verdigris Gas Lamp Post', '緑青鋳鉄ガス街灯'), chapter: 'L3 · v1.4' },
      { id: 'alarm_bell' as const, cat: 'v14' as const, name: pick('L1 監獄黃銅緊急警鈴', 'L1 监狱黄铜紧急警铃', 'Prison Brass Alarm Bell', '監獄緊急真鍮ベル'), chapter: 'L1 · v1.4' },
      { id: 'cipher' as const, cat: 'v13' as const, name: pick('L6/檔案室 1984 密碼轉輪機', 'L6/档案室 1984 密码转轮机', '1984 Cipher Rotor Machine', '1984年式暗号ローター機'), chapter: 'L6 · v1.3' },
      { id: 'microscope' as const, cat: 'v13' as const, name: pick('L4 警署法醫顯微鏡', 'L4 警署法医显微镜', 'Forensic Lab Microscope', '鑑識用双眼顕微鏡'), chapter: 'L4 · v1.3' },
      { id: 'gearbox' as const, cat: 'v13' as const, name: pick('L2 下水道齒輪水閘控箱', 'L2 下水道齿轮水闸控箱', 'Meshed Sluice Gearbox', '水門ギアボックス'), chapter: 'L2 · v1.3' },
      { id: 'barometer' as const, cat: 'v13' as const, name: pick('L1 牢房黃銅指針氣壓計', 'L1 牢房黄铜指针气压计', 'Brass Aneroid Barometer', '真鍮アネロイド気圧計'), chapter: 'L1 · v1.3' },
      { id: 'telegraph' as const, cat: 'v13' as const, name: pick('L5 鐵路摩斯電報音鳴器', 'L5 铁路摩斯电报音鸣器', 'Railway Telegraph Sounder', '鉄道モールス電信機'), chapter: 'L5 · v1.3' },
      { id: 'postbox' as const, cat: 'v13' as const, name: pick('L3 廢棄小鎮鑄鐵郵筒', 'L3 废弃小镇铸铁邮筒', 'Cobalt Cast-Iron Postbox', '鋳鉄製ポスト'), chapter: 'L3 · v1.3' },
      { id: 'clock' as const, cat: 'v12' as const, name: pick('L1 擺錘橡木掛鐘', 'L1 摆锤橡木挂钟', 'Oak Pendulum Clock', '振り子付き掛け時計'), chapter: 'L1 · v1.2' },
      { id: 'fan' as const, cat: 'v12' as const, name: pick('L2 旋轉鋼罩排氣風機', 'L2 旋转钢罩排气风机', 'Industrial Exhaust Fan', '工業用回転排気ファン'), chapter: 'L2 · v1.2' },
      { id: 'payphone' as const, cat: 'v12' as const, name: pick('L3 復古鑄鐵公用電話', 'L3 复古铸铁公用电话', 'Vintage Rotary Payphone', '鋳鉄製公衆電話'), chapter: 'L3 · v1.2' },
      { id: 'recorder' as const, cat: 'v12' as const, name: pick('L4 審訊室盤式錄音機', 'L4 审讯室盘式录音机', 'Reel-to-Reel Recorder', 'オープンリール録音機'), chapter: 'L4 · v1.2' },
      { id: 'lantern' as const, cat: 'v12' as const, name: pick('L5 鐵路琥珀信號提燈', 'L5 铁路琥珀信号提灯', 'Railway Signal Lantern', '鉄道用真鍮信号灯'), chapter: 'L5 · v1.2' },
      { id: 'globe' as const, cat: 'v12' as const, name: pick('L6/檔案室 黃銅天球儀', 'L6/档案室 黄铜天球仪', 'Celestial Armillary Globe', '真鍮天球儀'), chapter: 'L6 · v1.2' },
      { id: 'orrery' as const, cat: 'v11' as const, name: pick('檔案室黃銅天文儀', '档案室黄铜天文仪', 'Archive Brass Orrery', '保管庫の真鍮天文儀'), chapter: 'HIDDEN' },
      { id: 'flashlight' as const, cat: 'v11' as const, name: pick('1984 滾花鋼殼手電筒', '1984 滚花钢壳手电筒', '1984 Knurled Flashlight', '1984年製懐中電灯'), chapter: 'FPS' },
      { id: 'valve' as const, cat: 'v11' as const, name: pick('法蘭壓力錶閥門', '法兰压力表阀门', 'Flanged Pressure Valve', 'フランジ圧力弁'), chapter: 'L2 / L5' },
      { id: 'breaker' as const, cat: 'v11' as const, name: pick('高壓絕緣配電箱', '高压绝缘配电箱', 'Porcelain Breaker Box', '高圧絶縁配電盤'), chapter: 'L1 / L4' },
      { id: 'radiator' as const, cat: 'v11' as const, name: pick('八片鑄鐵蒸汽暖氣機', '八片铸铁蒸汽暖气机', '8-Fin Cast-Iron Radiator', '鋳鉄製スチーム放熱器'), chapter: 'L1' },
      { id: 'manifold' as const, cat: 'v11' as const, name: pick('雙管法蘭匯流排', '双管法兰汇流排', 'Twin Sewer Manifold', '二重フランジ配管'), chapter: 'L2' },
      { id: 'pinboard' as const, cat: 'v11' as const, name: pick('紅線證物軟木調查板', '红线证物软木调查板', 'Red-String Evidence Board', '証拠コルク調査板'), chapter: 'L4' },
      { id: 'bollard' as const, cat: 'v11' as const, name: pick('碼頭繫纜樁與麻繩捲', '码头系缆桩与麻绳卷', 'Harbor Bollard & Rope Coil', '港湾係船柱とロープ'), chapter: 'L6' },
    ];
  }, [language]);

  const ui = useMemo(() => {
    if (language === 'en') {
      return {
        title: 'v1.5.0 3D Craft Model Gallery (32 Models)',
        subtitle: 'Drag to orbit · Scroll to zoom · Toggle Exploded View, Wireframe & live animations',
        wireframe: 'Wireframe',
        explode: 'Explode',
        reset: 'Reset View',
        warm: 'Archival Warm',
        moon: 'Prison Moon',
        spot: 'Interrogation',
        close: 'Close',
        tris: 'Triangles',
        meshes: 'Sub-Meshes',
      };
    }
    if (language === 'ja') {
      return {
        title: 'v1.5.0 3D 造形モデル展覧室（全32種）',
        subtitle: 'ドラッグ回転・スクロール拡大・分解表示＆リアルタイム駆動アニメーション対応',
        wireframe: 'ワイヤー',
        explode: '分解表示',
        reset: '視点戻す',
        warm: 'アーカイブ暖光',
        moon: '監獄の冷月',
        spot: '尋問スポット',
        close: '閉じる',
        tris: 'ポリゴン数',
        meshes: '部品メッシュ',
      };
    }
    if (language === 'zh-Hans') {
      return {
        title: 'v1.5.0 3D 精细模型展厅（32 款）',
        subtitle: '拖拽旋转 · 滚轮缩放 · 支持爆炸分解视图、实时机械动画与线框拓扑',
        wireframe: '线框模式',
        explode: '爆炸分解',
        reset: '重设视角',
        warm: '档案馆暖光',
        moon: '监狱冷月',
        spot: '审讯强聚光',
        close: '关闭',
        tris: '三角面数',
        meshes: '子网格数',
      };
    }
    return {
      title: 'v1.5.0 3D 精細模型展廳（32 款）',
      subtitle: '拖曳旋轉 · 滾輪縮放 · 支援爆炸分解視圖、即時機械動畫與線框拓撲',
      wireframe: '線框模式',
      explode: '爆炸分解',
      reset: '重設視角',
      warm: '檔案館暖光',
      moon: '監獄冷月',
      spot: '審訊強聚光',
      close: '關閉',
      tris: '三角面數',
      meshes: '子網格數',
    };
  }, [language]);

  useEffect(() => {
    if (!open) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const width = Math.max(320, host.clientWidth || 520);
    const height = Math.max(260, host.clientHeight || 360);
    rendererRef.current = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111513);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 50);
    let orbitYaw = 0.45;
    let orbitPitch = 0.24;
    let orbitDist = 2.15;

    const hemi = new THREE.HemisphereLight(0xd9cfb8, 0x1b201d, 0.85);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.2);
    keyLight.position.set(2.8, 3.6, 2.4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x88b4d8, 1.15);
    rimLight.position.set(-2.6, 1.8, -2.2);
    scene.add(rimLight);

    const mats = createMaterialLibrary(renderer);
    const extraMats: THREE.Material[] = [];

    // Subtle dark pedestal stage
    const stageGeo = new THREE.CylinderGeometry(1.05, 1.12, 0.08, 36);
    const stageMesh = new THREE.Mesh(stageGeo, mats.darkIron);
    stageMesh.position.y = -0.78;
    scene.add(stageMesh);

    const blueprintGrid = new THREE.GridHelper(4.4, 22, 0x5cc8ff, 0x1d4e78);
    blueprintGrid.position.y = -0.735;
    blueprintGrid.visible = false;
    scene.add(blueprintGrid);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let currentDisposer: (() => void) | null = null;
    let currentUpdater: ((dt: number, elapsed: number) => void) | null = null;
    let explodeItems: Array<{ obj: THREE.Object3D; basePos: THREE.Vector3; dir: THREE.Vector3 }> = [];
    let explodeBlend = 0;

    const mountModel = (id: GalleryModelId) => {
      if (currentDisposer) {
        currentDisposer();
        currentDisposer = null;
      }
      currentUpdater = null;
      explodeItems = [];
      explodeBlend = 0;
      while (pivot.children.length > 0) {
        const child = pivot.children[0];
        pivot.remove(child);
        if (child instanceof THREE.Group) disposeRoomGeometries(child);
      }

      let modelRoot: THREE.Object3D;
      if (id === 'radar_console') {
        const rig = createHarborRadarConsole(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'polygraph') {
        const rig = createPrecinctPolygraphMachine(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'semaphore') {
        const rig = createTrainSignalSemaphore(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'turbine') {
        const rig = createSewerTurbineGenerator(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'weathervane') {
        const rig = createTownClockworkWeathervane(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'searchlight') {
        const rig = createPrisonSearchlightTurret(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'microfilm') {
        const rig = createMicrofilmReader(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'alarm_bell') {
        const rig = createPrisonAlarmBell(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'piston_pump') {
        const rig = createSewerPistonPump(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'gas_lamp') {
        const rig = createTownGasLampPost(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'typewriter') {
        const rig = createVintageTypewriter(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'boiler_gauge') {
        const rig = createTrainBoilerGaugeCluster(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'cipher') {
        const rig = createCipherRotorMachine(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'microscope') {
        const rig = createForensicMicroscope(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'gearbox') {
        const rig = createSluiceGearbox(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'barometer') {
        const rig = createBrassBarometer(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'telegraph') {
        const rig = createRailwayTelegraphSounder(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'postbox') {
        const rig = createVintagePostbox(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => rig.animate(elapsed, false);
      } else if (id === 'clock') {
        const rig = createPendulumWallClock(mats);
        modelRoot = rig.root;
        currentUpdater = rig.update;
        currentDisposer = rig.dispose;
      } else if (id === 'fan') {
        const rig = createIndustrialExhaustFan(mats);
        modelRoot = rig.root;
        currentUpdater = rig.update;
        currentDisposer = rig.dispose;
      } else if (id === 'payphone') {
        const rig = createVintagePayphoneBox(mats);
        modelRoot = rig.root;
        currentUpdater = rig.update;
        currentDisposer = rig.dispose;
      } else if (id === 'recorder') {
        const rig = createReelToReelRecorder(mats);
        modelRoot = rig.root;
        currentUpdater = rig.update;
        currentDisposer = rig.dispose;
      } else if (id === 'lantern') {
        const rig = createRailwaySignalLantern(mats);
        modelRoot = rig.root;
        currentUpdater = rig.update;
        currentDisposer = rig.dispose;
      } else if (id === 'globe') {
        const rig = createCelestialArchiveGlobe(mats);
        modelRoot = rig.root;
        currentUpdater = rig.update;
        currentDisposer = rig.dispose;
      } else if (id === 'flashlight') {
        const rig = createHandheldFlashlightViewmodel(mats);
        rig.lensMat.emissiveIntensity = 1.9;
        rig.haloMat.opacity = 0.22;
        modelRoot = rig.root;
        currentDisposer = rig.dispose;
      } else if (id === 'valve') {
        const rig = createValveWheelRig(mats);
        modelRoot = rig.group;
      } else if (id === 'breaker') {
        const rig = createBreakerBoxRig(mats, extraMats);
        modelRoot = rig.group;
      } else if (id === 'radiator') {
        modelRoot = createCastIronRadiator(mats);
      } else if (id === 'manifold') {
        const rig = createSewerPipeManifold(mats);
        modelRoot = rig.group;
      } else if (id === 'pinboard') {
        modelRoot = createEvidencePinboard(mats, extraMats);
      } else if (id === 'bollard') {
        modelRoot = createHarborBollardRopeCoil(mats);
      } else {
        const rig = createArchiveOrreryChandelier(mats);
        modelRoot = rig.group;
        currentUpdater = (_dt, elapsed) => {
          rig.outerRing.rotation.z = elapsed * 0.35;
          rig.innerRing.rotation.x = elapsed * 0.52;
        };
      }

      // Normalize scale & center cleanly inside the turntable
      const box = new THREE.Box3().setFromObject(modelRoot);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z, 0.05);
      const targetSpan = 1.25;
      const scale = targetSpan / maxDim;
      modelRoot.scale.setScalar(scale);
      modelRoot.position.sub(center.multiplyScalar(scale));

      // Record direct children for smooth Exploded View inspection
      const childCenter = new THREE.Vector3();
      for (const ch of modelRoot.children) {
        childCenter.copy(ch.position);
        const dir = childCenter.clone();
        if (dir.lengthSq() < 0.0004) {
          dir.set((Math.random() - 0.5) * 0.5, 0.5, (Math.random() - 0.5) * 0.5);
        }
        dir.normalize();
        explodeItems.push({ obj: ch, basePos: ch.position.clone(), dir });
      }

      pivot.add(modelRoot);

      let meshes = 0;
      modelRoot.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) meshes += 1;
      });
      setStats({ tris: measureObject3DTriangles(modelRoot), meshes });
    };

    mountModel(selectedId);

    // Drag-to-orbit & scroll-to-zoom controls
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const dom = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      orbitYaw -= dx * 0.009;
      orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * 0.007, -0.65, 1.05);
    };
    const onUp = () => {
      dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitDist = THREE.MathUtils.clamp(orbitDist + e.deltaY * 0.0018, 1.05, 4.2);
    };

    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!renderer || !host) return;
      const w = Math.max(320, host.clientWidth || 520);
      const h = Math.max(260, host.clientHeight || 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderLoop = (now: number) => {
      rafId = window.requestAnimationFrame(renderLoop);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (!dragging && (spinSpeedRef.current > 0 || cinemaOrbitRef.current)) {
        orbitYaw += dt * (cinemaOrbitRef.current ? 0.55 : spinSpeedRef.current === 2 ? 0.95 : 0.42);
      }
      if (!dragging && cinemaOrbitRef.current) {
        orbitPitch = 0.24 + Math.sin(elapsed * 0.72) * 0.32;
      }

      currentUpdater?.(dt, elapsed);

      // Smooth Exploded View interpolation
      const targetExplode = explodedRef.current ? 1 : 0;
      explodeBlend += (targetExplode - explodeBlend) * Math.min(1, dt * 8);
      for (const item of explodeItems) {
        item.obj.position.copy(item.basePos).addScaledVector(item.dir, explodeBlend * 0.28);
      }

      // Apply lighting preset
      const preset = lightPresetRef.current;
      if (preset === 'warm') {
        keyLight.color.setHex(0xffdfb0);
        keyLight.intensity = 2.25;
        rimLight.color.setHex(0x88b4d8);
        rimLight.intensity = 1.15;
        hemi.intensity = 0.85;
      } else if (preset === 'moon') {
        keyLight.color.setHex(0x9ec0e8);
        keyLight.intensity = 1.85;
        rimLight.color.setHex(0x4b6c94);
        rimLight.intensity = 1.35;
        hemi.intensity = 0.65;
      } else {
        keyLight.color.setHex(0xfff4dd);
        keyLight.intensity = 3.1;
        rimLight.color.setHex(0xd4964c);
        rimLight.intensity = 0.7;
        hemi.intensity = 0.32;
      }

      // Apply Blueprint Technical Grid Backdrop dynamically
      const bpMode = blueprintRef.current;
      blueprintGrid.visible = bpMode;
      const targetBgHex = bpMode ? 0x0b1a2b : 0x111513;
      if (scene.background instanceof THREE.Color && scene.background.getHex() !== targetBgHex) {
        scene.background.setHex(targetBgHex);
      }

      // Apply wireframe & X-Ray Ghost mode dynamically
      const wf = wireframeRef.current;
      const xr = xrayRef.current;
      pivot.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const matsArr = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        matsArr.forEach((mat) => {
          if (!mat) return;
          if ('wireframe' in mat) (mat as THREE.MeshStandardMaterial).wireframe = wf;
          const mAny = mat as THREE.MeshStandardMaterial;
          if (mAny.userData.__origOpacity === undefined) {
            mAny.userData.__origOpacity = mAny.opacity;
            mAny.userData.__origTransparent = mAny.transparent;
            mAny.userData.__origDepthWrite = mAny.depthWrite;
          }
          if (xr) {
            mAny.transparent = true;
            mAny.opacity = Math.min(mAny.userData.__origOpacity, 0.34);
            mAny.depthWrite = false;
          } else {
            mAny.transparent = mAny.userData.__origTransparent;
            mAny.opacity = mAny.userData.__origOpacity;
            mAny.depthWrite = mAny.userData.__origDepthWrite;
          }
        });
      });

      camera.position.set(
        Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
        Math.sin(orbitPitch) * orbitDist + 0.08,
        Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
      );
      camera.lookAt(0, 0, 0);
      renderer?.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointercancel', onUp);
      dom.removeEventListener('wheel', onWheel);
      if (currentDisposer) currentDisposer();
      stageGeo.dispose();
      blueprintGrid.geometry.dispose();
      disposeRoomGeometries(pivot);
      extraMats.forEach((m) => m.dispose());
      mats.dispose();
      renderer?.dispose();
    };
  }, [open, selectedId, resetSignal]);

  if (!open) return null;

  const visibleCatalog = category === 'all' ? catalog : catalog.filter((c) => c.cat === category);

  const selectModel = (id: GalleryModelId) => {
    setSelectedId(id);
    onSelectModel?.(id);
  };

  const stepModel = (delta: number) => {
    const list = visibleCatalog.length > 0 ? visibleCatalog : catalog;
    const idx = list.findIndex((c) => c.id === selectedId);
    const next = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
    selectModel(list[next].id);
  };

  const handleCaptureSnapshot = () => {
    const canvas = rendererRef.current?.domElement;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `escape-room-v1.5.0-model-${selectedId}.png`;
      a.click();
      onCaptureSnapshot?.();
    } catch {
      // Ignore snapshot error
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-5 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={ui.title}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            stepModel(1);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            stepModel(-1);
          }
        }}
        className="relative w-full max-w-4xl max-h-[90dvh] archival-plate-brass text-[#eee8da] p-4 sm:p-5 flex flex-col gap-3 overflow-y-auto prison-scroll focus:outline-none"
      >
        <CornerBrackets size={11} color="#cfa358" rivets inset={4} />

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Cube3dIcon className="w-5 h-5 text-[#e5be70]" />
              <h2 className="font-display-serif text-lg sm:text-xl font-bold text-[#f7f0e1]">
                {ui.title}
              </h2>
            </div>
            <p className="text-xs text-[#aba596] mt-0.5">{ui.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 min-h-[38px] archival-btn text-xs text-[#e0d9c8] cursor-pointer shrink-0"
          >
            {ui.close}
          </button>
        </div>

        <BrassRule />

        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-3.5 min-h-[380px]">
          {/* Left 20-Model Selector with Category Filter Pills */}
          <div className="flex flex-col gap-2 max-h-[390px]">
            <div className="grid grid-cols-6 gap-1 text-[10px] font-mono-tabular">
              {(
                [
                  ['all', language === 'en' ? 'All' : language === 'ja' ? '全て' : '全部'],
                  ['v15', 'v1.5'],
                  ['v14', 'v1.4'],
                  ['v13', 'v1.3'],
                  ['v12', 'v1.2'],
                  ['v11', 'v1.1'],
                ] as const
              ).map(([catKey, label]) => (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setCategory(catKey)}
                  className={`py-1 border cursor-pointer transition-colors ${
                    category === catKey
                      ? 'bg-[#3d301d] border-[#d6ab5e] text-[#faf1dc]'
                      : 'bg-[#121614] border-[#2a312d] text-[#9b968a] hover:text-[#e6dfd0]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1.5 overflow-y-auto prison-scroll pr-1">
            {visibleCatalog.map((item) => {
              const active = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectModel(item.id)}
                  className={`px-3 py-2 text-left border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#252d28] border-[#d6ab5e] text-[#faf3e2]'
                      : 'bg-[#121614] border-[#2a312d] text-[#c7c1b3] hover:bg-[#19201c]'
                  }`}
                >
                  <span className="text-xs font-medium truncate">{item.name}</span>
                  <span className="font-mono-tabular text-[10px] text-[#c9a868] shrink-0">
                    {item.chapter}
                  </span>
                </button>
              );
            })}
            </div>
          </div>

          {/* Right Interactive 3D Turntable */}
          <div className="flex flex-col gap-2.5">
            <div className="relative w-full h-[300px] sm:h-[340px] border border-[#3a413c] bg-[#101412] overflow-hidden cursor-grab active:cursor-grabbing">
              <div ref={canvasHostRef} className="w-full h-full" />
              <div className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-[#101412]/88 border border-[#38403b] font-mono-tabular text-[11px] text-[#d9d2c2] flex items-center gap-2.5 pointer-events-none">
                <span>
                  {ui.tris}: <strong className="text-[#e8c273]">{stats.tris.toLocaleString()}</strong>
                </span>
                <span aria-hidden="true" className="text-[#565f59]">·</span>
                <span>
                  {ui.meshes}: <strong className="text-[#e8c273]">{stats.meshes}</strong>
                </span>
                <span aria-hidden="true" className="text-[#565f59]">·</span>
                <span className="text-[#8ad0a2]">UV2 · PBR</span>
              </div>
            </div>

            {/* Studio Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                {(['warm', 'moon', 'spot'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLightPreset(preset)}
                    className={`px-2.5 py-1.5 border cursor-pointer transition-colors ${
                      lightPreset === preset
                        ? 'archival-btn-brass text-[#faf1dc]'
                        : 'archival-btn text-[#b8b3a6]'
                    }`}
                  >
                    {ui[preset]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="gallery-explode-btn"
                  onClick={() => setExploded((v) => !v)}
                  className={`px-2.5 py-1.5 border cursor-pointer transition-colors flex items-center gap-1 ${
                    exploded
                      ? 'bg-[#362845] border-[#a882e0] text-[#ede3ff]'
                      : 'archival-btn text-[#c8c2b4]'
                  }`}
                >
                  <ExplodeIcon className="w-3.5 h-3.5" />
                  <span>{ui.explode}</span>
                </button>
                <button
                  type="button"
                  data-testid="gallery-xray-btn"
                  onClick={() => {
                    setXray((v) => {
                      const next = !v;
                      if (next) onToggleXRay?.();
                      return next;
                    });
                  }}
                  className={`px-2.5 py-1.5 border cursor-pointer transition-colors flex items-center gap-1 ${
                    xray
                      ? 'bg-[#193545] border-[#6bc5e8] text-[#e1f6ff]'
                      : 'archival-btn text-[#c8c2b4]'
                  }`}
                >
                  <XRayIcon className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'X-Ray' : language === 'ja' ? 'X線透過' : language === 'zh-Hans' ? 'X光透视' : 'X光透視'}</span>
                </button>
                <button
                  type="button"
                  data-testid="gallery-cinema-btn"
                  onClick={() => {
                    setCinemaOrbit((v) => {
                      const next = !v;
                      if (next) onToggleCinemaOrbit?.();
                      return next;
                    });
                  }}
                  className={`px-2.5 py-1.5 border cursor-pointer transition-colors flex items-center gap-1 ${
                    cinemaOrbit
                      ? 'bg-[#362b16] border-[#e8be6b] text-[#fff4d6]'
                      : 'archival-btn text-[#c8c2b4]'
                  }`}
                >
                  <CinemaOrbitIcon className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Cinema' : language === 'ja' ? 'シネマ軌道' : language === 'zh-Hans' ? '电影环绕' : '電影環繞'}</span>
                </button>
                <button
                  type="button"
                  data-testid="gallery-blueprint-btn"
                  onClick={() => {
                    setBlueprint((v) => {
                      const next = !v;
                      if (next) onToggleBlueprint?.();
                      return next;
                    });
                  }}
                  className={`px-2.5 py-1.5 border cursor-pointer transition-colors flex items-center gap-1 ${
                    blueprint
                      ? 'bg-[#102b47] border-[#5cc8ff] text-[#dff4ff]'
                      : 'archival-btn text-[#c8c2b4]'
                  }`}
                >
                  <BlueprintIcon className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Blueprint' : language === 'ja' ? '青図' : language === 'zh-Hans' ? '蓝图网格' : '藍圖網格'}</span>
                </button>
                <button
                  type="button"
                  data-testid="gallery-wireframe-btn"
                  onClick={() => setWireframe((v) => !v)}
                  className={`px-2.5 py-1.5 border cursor-pointer transition-colors ${
                    wireframe
                      ? 'bg-[#203c2c] border-[#6cb889] text-[#e7f8ee]'
                      : 'archival-btn text-[#c8c2b4]'
                  }`}
                >
                  {ui.wireframe}
                </button>
                <button
                  type="button"
                  data-testid="gallery-snapshot-btn"
                  onClick={handleCaptureSnapshot}
                  className="px-2.5 py-1.5 border archival-btn text-[#e8c479] cursor-pointer flex items-center gap-1"
                >
                  <CameraIcon className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExploded(false);
                    setXray(false);
                    setBlueprint(false);
                    setCinemaOrbit(false);
                    setWireframe(false);
                    setResetSignal((n) => n + 1);
                  }}
                  className="px-2 py-1.5 border archival-btn text-[#c8c2b4] cursor-pointer"
                >
                  {ui.reset}
                </button>
                <div className="inline-flex border border-[#363d38] divide-x divide-[#363d38]">
                  {([0, 1, 2] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSpinSpeed(spd)}
                      className={`px-2 py-1.5 font-mono-tabular text-[11px] cursor-pointer ${
                        spinSpeed === spd
                          ? 'bg-[#46361f] text-[#faf0d9]'
                          : 'bg-[#121614] text-[#9b968a] hover:text-[#e6dfd0]'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
