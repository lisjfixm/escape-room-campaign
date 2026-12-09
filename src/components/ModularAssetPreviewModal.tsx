import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { createMaterialLibrary } from '../engine/materials';
import {
  buildModularAssetByManifestEntry,
  measureObject3DTriangles,
  measureUv2Coverage,
} from '../engine/modular3dKit';
import { ProductionAssetSpec } from '../game/productionManifest';
import { ExportIcon } from './Icons';
import { CornerBrackets, KeyCap } from './UiOrnament';
import { useModalFocusTrap } from './useModalFocusTrap';

interface ModularAssetPreviewModalProps {
  asset: ProductionAssetSpec;
  onClose: () => void;
}

type ActiveLodIdx = 0 | 1 | 2;

export const ModularAssetPreviewModal: React.FC<ModularAssetPreviewModalProps> = ({
  asset,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [lodIdx, setLodIdx] = useState<ActiveLodIdx>(0);
  const [wireframe, setWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [metrics, setMetrics] = useState<{
    triangles: number;
    uv2Meshes: number;
    totalMeshes: number;
  }>({ triangles: 0, uv2Meshes: 0, totalMeshes: 0 });

  useModalFocusTrap(dialogRef, true, asset.assetName);

  // Refs for on-demand rendering & GLB export without tearing down WebGLRenderer
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const lodLevelsRef = useRef<THREE.Object3D[]>([]);
  const activeGroupRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.Object3D | null>(null);
  const orbitRef = useRef({ yaw: 0.68, pitch: 0.36, distance: 2.2, targetY: 0.5 });

  const renderOnce = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    const { yaw, pitch, distance, targetY } = orbitRef.current;
    const cp = Math.cos(pitch);
    camera.position.set(
      Math.sin(yaw) * cp * distance,
      targetY + Math.sin(pitch) * distance,
      Math.cos(yaw) * cp * distance,
    );
    camera.lookAt(0, targetY, 0);
    renderer.render(scene, camera);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(320, container.clientWidth || 640);
    const height = Math.max(260, container.clientHeight || 360);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111513);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 80);
    cameraRef.current = camera;

    // Gritty studio 3-point lighting matching campaign mood
    const hemi = new THREE.HemisphereLight(0xd7d1c4, 0x262c28, 1.15);
    const key = new THREE.DirectionalLight(0xffe4bd, 1.85);
    key.position.set(3.2, 5.4, 3.8);
    const rim = new THREE.DirectionalLight(0x88a4b8, 0.85);
    rim.position.set(-3.5, 2.8, -3.2);
    scene.add(hemi, key, rim);

    // 0.5m metric grid & +Z/+Y base-center pivot axes
    const helperGroup = new THREE.Group();
    const grid = new THREE.GridHelper(6, 12, 0x6f5a38, 0x2a312d);
    helperGroup.add(grid);
    const axes = new THREE.AxesHelper(0.65);
    axes.position.y = 0.004;
    helperGroup.add(axes);
    scene.add(helperGroup);
    gridRef.current = helperGroup;

    const mats = createMaterialLibrary(renderer);
    const lodAsset = buildModularAssetByManifestEntry(asset, mats);

    const extractedLevels = lodAsset.levels.map((lvl) => lvl.object);
    lodLevelsRef.current = extractedLevels;

    const wrapper = new THREE.Group();
    wrapper.name = asset.assetName;
    if (extractedLevels[0]) {
      wrapper.add(extractedLevels[0]);
    }
    scene.add(wrapper);
    activeGroupRef.current = wrapper;

    // Auto-frame camera distance to bounding box so tiny relics (0.18m) and 3m walls both frame cleanly
    const bbox = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bbox.getSize(size);
    bbox.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.22);
    orbitRef.current = {
      yaw: 0.64,
      pitch: 0.34,
      distance: Math.max(0.42, maxDim * 2.1),
      targetY: Math.max(0.04, center.y),
    };

    const tris = measureObject3DTriangles(wrapper);
    const uv2 = measureUv2Coverage(wrapper);
    setMetrics({ triangles: tris, uv2Meshes: uv2.uv2Meshes, totalMeshes: uv2.totalMeshes });

    renderOnce();

    // Drag to orbit (on-demand rendering only)
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      orbitRef.current.yaw -= dx * 0.009;
      orbitRef.current.pitch = Math.max(-0.35, Math.min(1.25, orbitRef.current.pitch + dy * 0.008));
      renderOnce();
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };
    const onPointerCancel = (e: PointerEvent) => {
      dragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.distance = Math.max(
        0.25,
        Math.min(12.0, orbitRef.current.distance * (1 + Math.sign(e.deltaY) * 0.12)),
      );
      renderOnce();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      renderOnce();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      mats.dispose();
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      activeGroupRef.current = null;
      lodLevelsRef.current = [];
    };
  }, [asset]);

  // Swap active LOD level (LOD0 / LOD1 / LOD2) cleanly and re-measure triangles + UV2
  useEffect(() => {
    const wrapper = activeGroupRef.current;
    const levels = lodLevelsRef.current;
    if (!wrapper || levels.length === 0) return;

    while (wrapper.children.length > 0) {
      wrapper.remove(wrapper.children[0]);
    }
    const targetObj = levels[Math.min(lodIdx, levels.length - 1)];
    if (targetObj) {
      targetObj.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const m = mesh.material;
        if (Array.isArray(m)) {
          m.forEach((mat) => {
            if ('wireframe' in mat) (mat as THREE.MeshStandardMaterial).wireframe = wireframe;
          });
        } else if (m && 'wireframe' in m) {
          (m as THREE.MeshStandardMaterial).wireframe = wireframe;
        }
      });
      wrapper.add(targetObj);
    }

    const tris = measureObject3DTriangles(wrapper);
    const uv2 = measureUv2Coverage(wrapper);
    setMetrics({ triangles: tris, uv2Meshes: uv2.uv2Meshes, totalMeshes: uv2.totalMeshes });
    renderOnce();
  }, [lodIdx, wireframe]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.visible = showGrid;
      renderOnce();
    }
  }, [showGrid]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const handleExportGlb = () => {
    const wrapper = activeGroupRef.current;
    if (!wrapper || exporting) return;
    setExporting(true);
    setExportStatus(null);
    const exporter = new GLTFExporter();
    exporter.parse(
      wrapper,
      (result) => {
        try {
          const blob =
            result instanceof ArrayBuffer
              ? new Blob([result], { type: 'model/gltf-binary' })
              : new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
          const ext = result instanceof ArrayBuffer ? 'glb' : 'gltf';
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${asset.assetName}_LOD${lodIdx}.${ext}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setExportStatus(
            `已匯出 ${asset.assetName}_LOD${lodIdx}.${ext}（含 UV2 光照座標，${metrics.triangles} tris）。`,
          );
        } catch {
          setExportStatus('匯出 3D 模型失敗，請重試。');
        } finally {
          setExporting(false);
        }
      },
      () => {
        setExportStatus('GLB 序列化發生錯誤，請改試其他 LOD 層級。');
        setExporting(false);
      },
      { binary: true },
    );
  };

  const budgetForLod = asset.lodLevels[lodIdx]?.maxTriangles ?? asset.triangleCount;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 focus:outline-none"
      data-testid="modular-asset-preview-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`3D 資產檢視：${asset.displayNameZh}`}
    >
      <div className="relative w-full max-w-3xl archival-plate-brass flex flex-col overflow-hidden">
        <CornerBrackets size={11} color="#cfa359" rivets inset={3} />

        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#3c3a2e] flex items-start justify-between gap-3">
          <div>
            <div className="font-mono-tabular text-xs text-[#e0b86c]">{asset.assetName}</div>
            <h3 className="font-display-serif text-base font-semibold text-[#f5ecd9] mt-0.5">
              {asset.displayNameZh}
            </h3>
            <p className="text-[11px] text-[#aba69a] mt-0.5">{asset.orientationNote}</p>
          </div>
          <button
            type="button"
            data-testid="close-asset-preview-btn"
            onClick={onClose}
            className="px-3 py-1.5 min-h-[44px] sm:min-h-[38px] archival-btn text-xs text-[#e7e1d2] cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <span>關閉預覽</span>
            <KeyCap className="hidden sm:inline-flex">ESC</KeyCap>
          </button>
        </div>

        {/* 3D Interactive Viewport with Optical Viewfinder Frame */}
        <div className="relative bg-[#0f1311] border-b border-[#333935]">
          <div
            ref={mountRef}
            data-testid="asset-preview-canvas-host"
            className="w-full h-[340px] cursor-grab active:cursor-grabbing select-none"
          />
          <CornerBrackets size={16} color="rgba(218, 186, 120, 0.45)" inset={12} />
          {contextLost && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 bg-[#0e1210]/90 flex items-center justify-center text-xs text-[#e6c47c] p-4 text-center"
            >
              3D 檢視環境暫時中斷，正在等待圖形介面恢復……
            </div>
          )}
          <div className="absolute bottom-2.5 left-3 px-2.5 py-1 archival-plate text-[10px] text-[#c7c0b0] pointer-events-none">
            左鍵拖曳旋轉檢視 · 滾輪縮放 · 網格 0.5m · 紅+X / 綠+Y / 藍+Z
          </div>
        </div>

        {/* Controls & Measured Telemetry */}
        <div className="p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* LOD0 / LOD1 / LOD2 Switcher */}
            <div className="flex items-center gap-1.5" role="group" aria-label="細節層級">
              <span className="text-[11px] text-[#9f9a8e] mr-1">細節層級：</span>
              {([0, 1, 2] as ActiveLodIdx[]).map((idx) => (
                <button
                  key={idx}
                  type="button"
                  data-testid={`preview-lod-${idx}`}
                  aria-pressed={lodIdx === idx}
                  onClick={() => setLodIdx(idx)}
                  className={`min-h-[44px] sm:min-h-[36px] px-3 text-xs font-mono-tabular cursor-pointer transition-colors ${
                    lodIdx === idx
                      ? 'archival-btn-brass text-[#f7edd9] font-semibold'
                      : 'archival-btn text-[#b4afa2]'
                  }`}
                >
                  LOD{idx}
                </button>
              ))}
            </div>

            {/* Viewport Toggles & GLB Export */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="preview-wireframe-toggle"
                aria-pressed={wireframe}
                onClick={() => setWireframe((w) => !w)}
                className={`min-h-[44px] sm:min-h-[36px] px-2.5 text-xs border cursor-pointer ${
                  wireframe
                    ? 'bg-[#2a3930] border-[#78a185] text-[#ebf4ee]'
                    : 'archival-btn text-[#b4afa2]'
                }`}
              >
                線框檢視
              </button>
              <button
                type="button"
                aria-pressed={showGrid}
                onClick={() => setShowGrid((g) => !g)}
                className={`min-h-[44px] sm:min-h-[36px] px-2.5 text-xs border cursor-pointer ${
                  showGrid
                    ? 'bg-[#25312a] border-[#61826d] text-[#e1ece5]'
                    : 'archival-btn text-[#b4afa2]'
                }`}
              >
                0.5m 網格
              </button>
              <button
                type="button"
                data-testid="export-asset-glb-btn"
                disabled={exporting}
                onClick={handleExportGlb}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 archival-cta text-xs text-[#fbf4e6] cursor-pointer disabled:opacity-50"
              >
                <ExportIcon className="w-3.5 h-3.5" />
                <span>{exporting ? '匯出中…' : `匯出 LOD${lodIdx} .GLB`}</span>
              </button>
            </div>
          </div>

          {/* Measured Geometry & PBR Specification Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono-tabular">
            <div className="px-2.5 py-2 archival-well">
              <div className="text-[#969186]">實測三角面（LOD{lodIdx}）</div>
              <div className="text-[#efe7d5] font-semibold mt-0.5" data-testid="preview-measured-tris">
                {metrics.triangles.toLocaleString()} / 上限 {budgetForLod.toLocaleString()}
              </div>
            </div>
            <div className="px-2.5 py-2 archival-well">
              <div className="text-[#969186]">UV2 光照圖通道</div>
              <div className="text-[#9ec4a7] font-semibold mt-0.5">
                {metrics.uv2Meshes}/{metrics.totalMeshes} 網格就緒
              </div>
            </div>
            <div className="px-2.5 py-2 archival-well">
              <div className="text-[#969186]">貼圖與材質槽</div>
              <div className="text-[#efe7d5] font-semibold truncate mt-0.5">
                {asset.textureSet.resolutionPx}px · {asset.materialSlots.join(', ')}
              </div>
            </div>
            <div className="px-2.5 py-2 archival-well">
              <div className="text-[#969186]">切換距離</div>
              <div className="text-[#efe7d5] font-semibold mt-0.5">
                {asset.lodLevels[lodIdx]?.switchDistanceM ?? 0} m
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#c4bfb1] leading-relaxed">{asset.wearDescription}</p>

          {exportStatus && (
            <div
              data-testid="asset-export-status"
              role="status"
              aria-live="polite"
              className="px-3 py-1.5 bg-[#1b241d] border border-[#5f7d64] text-xs text-[#d6ebd9]"
            >
              {exportStatus}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
