import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Columns2,
  Compass,
  Eraser,
  Link2,
  Link2Off,
  MapPin,
  Pencil,
  RotateCcw,
  Scissors,
  Square,
  Undo2,
  Upload,
} from 'lucide-react';
import {
  AnatomyViewport,
  AnatomyViewportHandle,
  CameraPose,
} from './components/AnatomyViewport';
import { ControlSidebar, LeftTab } from './components/ControlSidebar';
import { InspectorSidebar, QuizFeedback } from './components/InspectorSidebar';
import { PRESET_PINS } from './data/presetPins';
import { DEFAULT_LAYER_STATE, SPECIMEN_LIST } from './data/specimens';
import { ImportedSpecimenPackage, loadGlbSpecimen } from './engine/builders/glbImporter';
import {
  AnatomicalPartMeta,
  AnnotationPin,
  ClipAxis,
  LayerState,
  OrganSystemId,
  PostureMode,
  RaycastHitLayer,
  RenderMode,
  SpecimenDefinition,
  SpecimenId,
  ViewportDiagnostics,
} from './types/anatomy';

function getDefaultMorphs(spec: SpecimenDefinition): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of spec.morphParams) {
    out[p.id] = p.defaultValue;
  }
  return out;
}

const PIN_STORAGE_KEY = 'biomorph3d_user_pins_v1';

function loadInitialPins(): AnnotationPin[] {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return PRESET_PINS;
    const userPins = JSON.parse(raw) as AnnotationPin[];
    return [...PRESET_PINS, ...userPins.filter((p) => p.author === 'user')];
  } catch {
    return PRESET_PINS;
  }
}

export function App() {
  const [importedPackages, setImportedPackages] = useState<
    Record<string, ImportedSpecimenPackage>
  >({});
  const [dynamicPartsBySpecimen, setDynamicPartsBySpecimen] = useState<
    Record<string, Record<string, AnatomicalPartMeta>>
  >({});

  const allSpecimens = useMemo<SpecimenDefinition[]>(() => {
    const importedDefs = Object.values(importedPackages).map((pkg) => pkg.definition);
    return [...SPECIMEN_LIST, ...importedDefs].map((spec) => {
      const dyn = dynamicPartsBySpecimen[spec.id];
      return dyn ? { ...spec, parts: dyn } : spec;
    });
  }, [importedPackages, dynamicPartsBySpecimen]);

  const specimenMap = useMemo(() => {
    const map: Record<string, SpecimenDefinition> = {};
    for (const s of allSpecimens) map[s.id] = s;
    return map;
  }, [allSpecimens]);

  const [primaryId, setPrimaryId] = useState<SpecimenId>('human_atlas');
  const [secondaryId, setSecondaryId] = useState<SpecimenId>('vet_dog');
  const [compareMode, setCompareMode] = useState(false);
  const [syncCamera, setSyncCamera] = useState(true);
  const [syncHomology, setSyncHomology] = useState(true);

  const primarySpecimen = specimenMap[primaryId] ?? SPECIMEN_LIST[0];
  const secondarySpecimen = specimenMap[secondaryId] ?? SPECIMEN_LIST[2];

  const [leftTab, setLeftTab] = useState<LeftTab>('layers');
  const [posture, setPosture] = useState<PostureMode>('supine');
  const [layers, setLayers] = useState<LayerState>(DEFAULT_LAYER_STATE);
  const [renderMode, setRenderMode] = useState<RenderMode>('shaded');
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [clipAxis, setClipAxis] = useState<ClipAxis>('none');
  const [clipOffset, setClipOffset] = useState(0);
  const [clipFlip, setClipFlip] = useState(false);
  const [animatePhysiology, setAnimatePhysiology] = useState(true);

  const [morphBySpecimen, setMorphBySpecimen] = useState<
    Record<string, Record<string, number>>
  >(() => {
    const init: Record<string, Record<string, number>> = {};
    for (const s of SPECIMEN_LIST) init[s.id] = getDefaultMorphs(s);
    return init;
  });

  const primaryMorphs =
    morphBySpecimen[primarySpecimen.id] ?? getDefaultMorphs(primarySpecimen);
  const secondaryMorphs =
    morphBySpecimen[secondarySpecimen.id] ?? getDefaultMorphs(secondarySpecimen);

  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [secondarySelectedPartId, setSecondarySelectedPartId] = useState<string | null>(null);
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);
  const [peelHistory, setPeelHistory] = useState<string[]>([]);
  const [hitsAtCursor, setHitsAtCursor] = useState<RaycastHitLayer[]>([]);
  const [passThroughTranslucent, setPassThroughTranslucent] = useState(true);
  const hiddenPartIds = useMemo(() => new Set(peelHistory), [peelHistory]);

  const [pins, setPins] = useState<AnnotationPin[]>(loadInitialPins);
  const [pinMode, setPinMode] = useState(false);
  const [peelMode, setPeelMode] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [drawColor, setDrawColor] = useState('#ef4444');
  const [clearDrawNonce, setClearDrawNonce] = useState(0);
  const [activePinId, setActivePinId] = useState<string | null>(null);

  const [quizTargetId, setQuizTargetId] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0, streak: 0 });
  const [quizFeedback, setQuizFeedback] = useState<QuizFeedback | null>(null);

  const [diagnostics, setDiagnostics] = useState<ViewportDiagnostics>({
    meshCount: 0,
    triangleCount: 0,
    activePartCount: 0,
    fps: 60,
  });

  const [isDraggingGlb, setIsDraggingGlb] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const [poseFromA, setPoseFromA] = useState<CameraPose | null>(null);
  const [poseFromB, setPoseFromB] = useState<CameraPose | null>(null);

  const viewportARef = useRef<AnatomyViewportHandle | null>(null);
  const viewportBRef = useRef<AnatomyViewportHandle | null>(null);
  const glbInputRef = useRef<HTMLInputElement | null>(null);

  const persistUserPins = useCallback((nextPins: AnnotationPin[]) => {
    try {
      const userOnly = nextPins.filter((p) => p.author === 'user');
      localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(userOnly));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleSelectPrimarySpecimen = (nextId: SpecimenId) => {
    setPrimaryId(nextId);
    setSelectedPartId(null);
    setIsolatedPartId(null);
    setPeelHistory([]);
    setHitsAtCursor([]);
    setActivePinId(null);
    setQuizTargetId(null);
    setQuizFeedback(null);
  };

  const handlePeelPart = (partId: string) => {
    setPeelHistory((prev) => (prev.includes(partId) ? prev : [...prev, partId]));
    setHitsAtCursor((prev) => prev.filter((h) => h.partId !== partId));
    if (selectedPartId === partId) setSelectedPartId(null);
  };

  const handleUndoPeel = () => {
    setPeelHistory((prev) => prev.slice(0, -1));
  };

  const handleRestoreAllPeeled = () => {
    setPeelHistory([]);
  };

  const handleSelectPartA = (partId: string | null, hitsAtPoint?: RaycastHitLayer[]) => {
    if (hitsAtPoint !== undefined) {
      setHitsAtCursor(hitsAtPoint);
    }
    if (quizTargetId && partId) {
      const targetPart = primarySpecimen.parts[quizTargetId];
      const clickedPart = primarySpecimen.parts[partId];
      const isMatch =
        partId === quizTargetId ||
        (targetPart &&
          clickedPart &&
          targetPart.name.toLowerCase() === clickedPart.name.toLowerCase());
      setQuizScore((prev) => ({
        correct: prev.correct + (isMatch ? 1 : 0),
        total: prev.total + 1,
        streak: isMatch ? prev.streak + 1 : 0,
      }));
      setQuizFeedback({
        correct: Boolean(isMatch),
        clickedPartId: partId,
        clickedName: clickedPart?.name ?? partId,
        nonce: Date.now(),
      });
    }

    setSelectedPartId(partId);
    if (!partId) {
      setIsolatedPartId(null);
      return;
    }
    if (compareMode && syncHomology) {
      const partA = primarySpecimen.parts[partId];
      if (partA) {
        const matchB = Object.values(secondarySpecimen.parts).find(
          (p) => p.homologyGroup === partA.homologyGroup
        );
        setSecondarySelectedPartId(matchB?.id ?? null);
      }
    }
  };

  const handleSelectPartB = (partId: string | null) => {
    setSecondarySelectedPartId(partId);
    if (partId && syncHomology) {
      const partB = secondarySpecimen.parts[partId];
      if (partB) {
        const matchA = Object.values(primarySpecimen.parts).find(
          (p) => p.homologyGroup === partB.homologyGroup
        );
        if (matchA) setSelectedPartId(matchA.id);
      }
    }
  };

  const handleToggleLayer = (id: OrganSystemId) => {
    setLayers((prev) => ({
      ...prev,
      [id]: { ...prev[id], visible: !prev[id].visible },
    }));
  };

  const handleLayerOpacity = (id: OrganSystemId, opacity: number) => {
    setLayers((prev) => ({
      ...prev,
      [id]: { ...prev[id], opacity },
    }));
  };

  const handleIsolateLayer = (id: OrganSystemId | null) => {
    if (!id) {
      setLayers(DEFAULT_LAYER_STATE());
      return;
    }
    setLayers((prev) => {
      const next = { ...prev };
      (Object.keys(next) as OrganSystemId[]).forEach((k) => {
        next[k] = {
          visible: k === id,
          opacity: k === id ? 1 : prev[k].opacity,
        };
      });
      return next;
    });
  };

  const handleApplyLayerPreset = (
    preset:
      | 'all'
      | 'cardiac_vascular'
      | 'cardiac_valves'
      | 'respiratory_only'
      | 'skeleton'
      | 'xray_viscera'
  ) => {
    setRenderMode('shaded');
    const allOff = (): LayerState => ({
      integument: { visible: false, opacity: 0.15 },
      skeletal: { visible: false, opacity: 0.2 },
      connective: { visible: false, opacity: 0.5 },
      muscular: { visible: false, opacity: 0.25 },
      cardiac: { visible: false, opacity: 1 },
      arterial: { visible: false, opacity: 1 },
      venous: { visible: false, opacity: 1 },
      respiratory: { visible: false, opacity: 0.9 },
      digestive: { visible: false, opacity: 0.9 },
      urinary: { visible: false, opacity: 1 },
      nervous: { visible: false, opacity: 1 },
      endocrine_repro: { visible: false, opacity: 0.9 },
      custom: { visible: true, opacity: 1 },
    });

    if (preset === 'all') {
      setPeelHistory([]);
      setLayers(DEFAULT_LAYER_STATE());
    } else if (preset === 'cardiac_vascular') {
      setPeelHistory([]);
      const next = allOff();
      next.cardiac = { visible: true, opacity: 1 };
      next.arterial = { visible: true, opacity: 0.95 };
      next.venous = { visible: true, opacity: 0.85 };
      next.skeletal = { visible: true, opacity: 0.14 };
      setLayers(next);
    } else if (preset === 'cardiac_valves') {
      const next = allOff();
      next.cardiac = { visible: true, opacity: 1 };
      next.arterial = { visible: true, opacity: 0.85 };
      next.venous = { visible: true, opacity: 0.45 };
      setLayers(next);
      // Peel outer cardiac walls to reveal all 4 heart valves, papillary muscles & chambers
      setPeelHistory(['FJ2428', 'FJ2438', 'FJ2439']);
      setSelectedPartId('FJ2420');
      setTimeout(() => viewportARef.current?.focusPart('FJ2420'), 80);
    } else if (preset === 'respiratory_only') {
      setPeelHistory([]);
      const next = allOff();
      next.respiratory = { visible: true, opacity: 0.95 };
      next.skeletal = { visible: true, opacity: 0.16 };
      setLayers(next);
    } else if (preset === 'skeleton') {
      setPeelHistory([]);
      const next = allOff();
      next.skeletal = { visible: true, opacity: 1 };
      next.connective = { visible: true, opacity: 0.85 };
      setLayers(next);
    } else {
      setPeelHistory([]);
      setLayers({
        integument: { visible: true, opacity: 0.12 },
        skeletal: { visible: true, opacity: 0.2 },
        connective: { visible: false, opacity: 0.4 },
        muscular: { visible: true, opacity: 0.1 },
        cardiac: { visible: true, opacity: 1 },
        arterial: { visible: true, opacity: 0.95 },
        venous: { visible: true, opacity: 0.85 },
        respiratory: { visible: true, opacity: 0.9 },
        digestive: { visible: true, opacity: 0.92 },
        urinary: { visible: true, opacity: 1 },
        nervous: { visible: true, opacity: 0.85 },
        endocrine_repro: { visible: true, opacity: 0.9 },
        custom: { visible: true, opacity: 0.5 },
      });
    }
  };

  const handleClipAxisChange = (axis: ClipAxis) => {
    setClipAxis(axis);
    if (axis === 'y') setClipOffset(posture === 'supine' ? 0.96 : 1.0);
    else setClipOffset(0.0);
  };

  const handleMorphChange = (paramId: string, val: number) => {
    setMorphBySpecimen((prev) => ({
      ...prev,
      [primarySpecimen.id]: {
        ...(prev[primarySpecimen.id] ?? getDefaultMorphs(primarySpecimen)),
        [paramId]: val,
      },
    }));
  };

  const handleResetMorphs = () => {
    setMorphBySpecimen((prev) => ({
      ...prev,
      [primarySpecimen.id]: getDefaultMorphs(primarySpecimen),
    }));
  };

  const handlePlacePin = (
    partId: string,
    position: [number, number, number],
    normal: [number, number, number]
  ) => {
    const part = primarySpecimen.parts[partId];
    const newPin: AnnotationPin = {
      id: `user_pin_${Date.now()}`,
      specimenId: primarySpecimen.id,
      partId,
      label: part ? `${part.name}` : 'Chú thích mới',
      note: 'Ghi chú giải phẫu cá nhân (chọn tab Ghim để chỉnh sửa nội dung).',
      position,
      normal,
      author: 'user',
    };
    const next = [...pins, newPin];
    setPins(next);
    persistUserPins(next);
    setActivePinId(newPin.id);
    setSelectedPartId(partId);
    setPinMode(false);
  };

  const handleUpdatePinNote = (pinId: string, label: string, note: string) => {
    const next = pins.map((p) => (p.id === pinId ? { ...p, label, note } : p));
    setPins(next);
    persistUserPins(next);
  };

  const handleDeletePin = (pinId: string) => {
    const next = pins.filter((p) => p.id !== pinId);
    setPins(next);
    persistUserPins(next);
    if (activePinId === pinId) setActivePinId(null);
  };

  const handleExportPins = () => {
    const data = pins.filter((p) => p.specimenId === primarySpecimen.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biomorph-pins-${primarySpecimen.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportPins = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as AnnotationPin[];
      if (!Array.isArray(parsed)) return;
      const sanitized = parsed.map((p, idx) => ({
        ...p,
        id: `user_imp_${Date.now()}_${idx}`,
        specimenId: primarySpecimen.id,
        author: 'user' as const,
      }));
      const next = [...pins, ...sanitized];
      setPins(next);
      persistUserPins(next);
    } catch {
      setImportError('Tệp JSON ghim chú thích không đúng định dạng.');
    }
  };

  const handleGlbFile = async (file: File) => {
    setImportError(null);
    if (!/\.(glb|gltf)$/i.test(file.name)) {
      setImportError('Vui lòng chọn tệp mô hình 3D định dạng .glb hoặc .gltf.');
      return;
    }
    try {
      const pkg = await loadGlbSpecimen(file);
      setImportedPackages((prev) => ({ ...prev, [pkg.definition.id]: pkg }));
      setMorphBySpecimen((prev) => ({
        ...prev,
        [pkg.definition.id]: getDefaultMorphs(pkg.definition),
      }));
      setPrimaryId(pkg.definition.id);
      setSelectedPartId(null);
      setIsolatedPartId(null);
    } catch (err) {
      setImportError(
        err instanceof Error ? `Lỗi nạp mô hình GLB: ${err.message}` : 'Không thể phân tích tệp GLB.'
      );
    }
  };

  const handleCaptureSnapshot = () => {
    const dataUrl = viewportARef.current?.captureScreenshot();
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `biomorph-${primarySpecimen.id}.png`;
    a.click();
  };

  const primaryPins = useMemo(
    () => pins.filter((p) => p.specimenId === primarySpecimen.id),
    [pins, primarySpecimen.id]
  );

  const secondaryPins = useMemo(
    () => pins.filter((p) => p.specimenId === secondarySpecimen.id),
    [pins, secondarySpecimen.id]
  );

  const humanSpecs = allSpecimens.filter((s) => s.category === 'human');
  const animalSpecs = allSpecimens.filter((s) => s.category === 'animal');
  const importedSpecs = allSpecimens.filter((s) => s.category === 'imported');

  const renderSpecimenOptions = () => (
    <>
      <optgroup label="Giải phẫu Người (Homo sapiens)">
        {humanSpecs.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="Giải phẫu Động vật (Animalia)">
        {animalSpecs.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </optgroup>
      {importedSpecs.length > 0 && (
        <optgroup label="Mô hình nạp ngoài (.GLB/.GLTF)">
          {importedSpecs.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </optgroup>
      )}
    </>
  );

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 text-slate-900"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingGlb(true);
      }}
      onDragLeave={() => setIsDraggingGlb(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingGlb(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void handleGlbFile(file);
      }}
    >
      {/* Hidden GLB input */}
      <input
        ref={glbInputRef}
        type="file"
        accept=".glb,.gltf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleGlbFile(f);
          e.target.value = '';
        }}
      />

      {/* Top Navigation & Specimen Toolbar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/95 px-4 shadow-2xs backdrop-blur">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-500 text-white font-black text-xs shadow-sm">
              M3D
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-slate-900">
                Mô Hình 3D
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                  PHÒNG NGHIÊN CỨU
                </span>
              </div>
              <div className="text-[10px] text-slate-500">
                Giải Phẫu Phẫu Thuật &amp; Đa Mẫu Vật Trực Quan
              </div>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200" />

          {/* Primary Specimen Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-sky-700">
              {compareMode ? 'Mẫu A:' : 'Mẫu vật:'}
            </span>
            <select
              value={primarySpecimen.id}
              onChange={(e) => handleSelectPrimarySpecimen(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-2xs focus:border-sky-500 focus:outline-none"
            >
              {renderSpecimenOptions()}
            </select>
          </div>

          {/* Secondary Specimen Selector when comparing */}
          {compareMode && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-emerald-700">Mẫu B:</span>
              <select
                value={secondarySpecimen.id}
                onChange={(e) => {
                  setSecondaryId(e.target.value);
                  setSecondarySelectedPartId(null);
                }}
                className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-2xs focus:border-emerald-500 focus:outline-none"
              >
                {renderSpecimenOptions()}
              </select>
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {compareMode && (
            <>
              <button
                type="button"
                onClick={() => setSyncCamera((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  syncCamera
                    ? 'border-cyan-400 bg-cyan-50 text-cyan-800'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
                title="Đồng bộ góc xoay camera giữa 2 mẫu vật"
              >
                {syncCamera ? <Link2 className="h-3.5 w-3.5" /> : <Link2Off className="h-3.5 w-3.5" />}
                Đồng bộ góc nhìn
              </button>
              <button
                type="button"
                onClick={() => setSyncHomology((v) => !v)}
                className={`hidden md:inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  syncHomology
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
                title="Tự động đối chiếu cơ quan tương đồng khi chọn bộ phận"
              >
                Tương đồng
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              compareMode
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-500'
            }`}
          >
            {compareMode ? <Square className="h-3.5 w-3.5" /> : <Columns2 className="h-3.5 w-3.5" />}
            {compareMode ? 'Chế độ Đơn' : 'So sánh Song song'}
          </button>

          <button
            type="button"
            onClick={() => glbInputRef.current?.click()}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-500"
          >
            <Upload className="h-3.5 w-3.5" />
            Nạp .GLB/.GLTF
          </button>

          <button
            type="button"
            onClick={handleCaptureSnapshot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-500"
            title="Lưu ảnh chụp màn hình 3D hiện tại (.png)"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Chụp ảnh</span>
          </button>
        </div>
      </header>

      {/* Error Toast */}
      {importError && (
        <div className="flex items-center justify-between bg-rose-950/90 px-4 py-1.5 text-xs text-rose-200 border-b border-rose-700">
          <span>{importError}</span>
          <button
            type="button"
            onClick={() => setImportError(null)}
            className="underline hover:text-white"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Main 3-Pane Workspace */}
      <div className="flex flex-1 min-h-0">
        <ControlSidebar
          activeTab={leftTab}
          onTabChange={setLeftTab}
          specimen={primarySpecimen}
          posture={posture}
          onPostureChange={setPosture}
          layers={layers}
          onToggleLayer={handleToggleLayer}
          onLayerOpacity={handleLayerOpacity}
          onIsolateLayer={handleIsolateLayer}
          onApplyLayerPreset={handleApplyLayerPreset}
          renderMode={renderMode}
          onRenderModeChange={setRenderMode}
          explodeAmount={explodeAmount}
          onExplodeChange={setExplodeAmount}
          clipAxis={clipAxis}
          onClipAxisChange={handleClipAxisChange}
          clipOffset={clipOffset}
          onClipOffsetChange={setClipOffset}
          clipFlip={clipFlip}
          onClipFlipChange={() => setClipFlip((v) => !v)}
          animatePhysiology={animatePhysiology}
          onTogglePhysiology={() => setAnimatePhysiology((v) => !v)}
          morphValues={primaryMorphs}
          onMorphChange={handleMorphChange}
          onResetMorphs={handleResetMorphs}
          onTriggerGlbUpload={() => glbInputRef.current?.click()}
        />

        {/* Center 3D Viewport(s) */}
        <main className="relative flex flex-1 min-w-0 bg-slate-100">
          {/* Viewport A */}
          <div className="relative flex-1 min-w-0 border-r border-slate-200">
            <AnatomyViewport
              ref={viewportARef}
              specimen={primarySpecimen}
              importedPackages={importedPackages}
              posture={posture}
              layers={layers}
              renderMode={renderMode}
              explodeAmount={explodeAmount}
              clipAxis={clipAxis}
              clipOffset={clipOffset}
              clipFlip={clipFlip}
              morphValues={primaryMorphs}
              selectedPartId={selectedPartId}
              isolatedPartId={isolatedPartId}
              hiddenPartIds={hiddenPartIds}
              passThroughTranslucent={passThroughTranslucent}
              animatePhysiology={animatePhysiology}
              pinMode={pinMode}
              peelMode={peelMode}
              drawMode={drawMode}
              drawColor={drawColor}
              clearDrawNonce={clearDrawNonce}
              pins={primaryPins}
              activePinId={activePinId}
              externalCameraPose={compareMode && syncCamera ? poseFromB : null}
              onCameraChange={(pose) => {
                if (compareMode && syncCamera) setPoseFromA(pose);
              }}
              onSelectPart={handleSelectPartA}
              onPeelPart={handlePeelPart}
              onPlacePin={handlePlacePin}
              onSelectPin={(pid) => {
                setActivePinId(pid);
                const found = pins.find((p) => p.id === pid);
                if (found) handleSelectPartA(found.partId);
              }}
              onDiagnostics={setDiagnostics}
              onPartsLoaded={(parts) =>
                setDynamicPartsBySpecimen((prev) => ({ ...prev, [primarySpecimen.id]: parts }))
              }
            />

            {/* Viewport A HUD */}
            <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-slate-200 bg-white/90 px-2 py-1 text-[11px] shadow-sm backdrop-blur">
                <Compass className="mr-1 h-3.5 w-3.5 text-sky-600" />
                <button
                  type="button"
                  onClick={() => viewportARef.current?.setViewPreset('front')}
                  className="rounded px-1.5 py-0.5 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  Trước
                </button>
                <button
                  type="button"
                  onClick={() => viewportARef.current?.setViewPreset('side')}
                  className="rounded px-1.5 py-0.5 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  Bên
                </button>
                <button
                  type="button"
                  onClick={() => viewportARef.current?.setViewPreset('top')}
                  className="rounded px-1.5 py-0.5 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  Trên
                </button>
                <button
                  type="button"
                  onClick={() => viewportARef.current?.resetCamera()}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-sky-700 hover:bg-sky-50"
                  title="Đặt lại camera mặc định"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPosture((p) => (p === 'supine' ? 'standing' : 'supine'))}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur transition ${
                    posture === 'supine'
                      ? 'border-cyan-400 bg-cyan-50/95 text-cyan-800'
                      : 'border-slate-200 bg-white/90 text-slate-700 hover:text-slate-900'
                  }`}
                  title="Chuyển đổi giữa tư thế nằm trên bàn giải phẫu và tư thế đứng"
                >
                  {posture === 'supine' ? 'Bàn giải phẫu' : 'Tư thế đứng'}
                </button>
                <button
                  type="button"
                  onClick={() => setPassThroughTranslucent((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold shadow-sm backdrop-blur transition ${
                    passThroughTranslucent
                      ? 'border-sky-400 bg-sky-50/95 text-sky-800'
                      : 'border-slate-200 bg-white/90 text-slate-600'
                  }`}
                  title="Bật: click xuyên qua lớp da/cơ mờ để chọn cơ quan bên trong. Tắt: click đúng lớp ngoài cùng."
                >
                  {passThroughTranslucent ? 'Xuyên lớp mờ' : 'Chọn lớp ngoài'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPeelMode((v) => !v);
                    setDrawMode(false);
                    setPinMode(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur transition ${
                    peelMode
                      ? 'border-orange-400 bg-orange-50/95 text-orange-800'
                      : 'border-slate-200 bg-white/90 text-slate-700 hover:text-slate-900'
                  }`}
                  title="Chế độ Dao mổ: nhấp vào từng bộ phận để bóc tách rời khỏi mô hình"
                >
                  <Scissors className="h-3 w-3" />
                  {peelMode ? 'Đang bóc từng phần' : 'Dao mổ (Bóc)'}
                </button>
                {peelHistory.length > 0 && (
                  <div className="flex items-center gap-1 rounded-lg border border-orange-300 bg-white/95 px-1.5 py-1 text-[11px] shadow-sm backdrop-blur">
                    <button
                      type="button"
                      onClick={handleUndoPeel}
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold text-orange-700 hover:bg-orange-50"
                      title="Hoàn tác bóc bộ phận vừa rồi"
                    >
                      <Undo2 className="h-3 w-3" />
                      Hoàn tác
                    </button>
                    <button
                      type="button"
                      onClick={handleRestoreAllPeeled}
                      className="rounded px-1.5 py-0.5 font-semibold text-slate-600 hover:bg-slate-100"
                      title="Hiện lại toàn bộ các bộ phận đã bóc"
                    >
                      Khôi phục ({peelHistory.length})
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDrawMode((v) => !v);
                    setPinMode(false);
                    setPeelMode(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur transition ${
                    drawMode
                      ? 'border-rose-400 bg-rose-50/95 text-rose-700'
                      : 'border-slate-200 bg-white/90 text-slate-700 hover:text-slate-900'
                  }`}
                  title="Vẽ trực tiếp lên bề mặt mô hình 3D"
                >
                  <Pencil className="h-3 w-3" />
                  {drawMode ? 'Đang vẽ 3D' : 'Bút vẽ 3D'}
                </button>
                {drawMode && (
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white/95 px-1.5 py-1 shadow-sm backdrop-blur">
                    {['#ef4444', '#0284c7', '#eab308', '#16a34a'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDrawColor(c)}
                        className={`h-3.5 w-3.5 rounded-full border ${
                          drawColor === c ? 'border-slate-900 scale-110' : 'border-transparent opacity-75'
                        }`}
                        style={{ backgroundColor: c }}
                        title="Chọn màu nét vẽ 3D"
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setClearDrawNonce((n) => n + 1)}
                      className="ml-0.5 rounded p-0.5 text-slate-600 hover:text-slate-950"
                      title="Xóa các nét vẽ 3D"
                    >
                      <Eraser className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPinMode((v) => !v);
                    setDrawMode(false);
                    setPeelMode(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur transition ${
                    pinMode
                      ? 'border-amber-400 bg-amber-50/95 text-amber-800'
                      : 'border-slate-200 bg-white/90 text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <MapPin className="h-3 w-3" />
                  {pinMode ? 'Đang đặt ghim...' : 'Ghim 3D'}
                </button>
              </div>
            </div>

            {/* Bottom-Left Diagnostics & Legend */}
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 text-[11px] text-slate-600 shadow-sm backdrop-blur">
              <span className="font-semibold text-sky-700">
                {compareMode ? `A: ${primarySpecimen.name}` : primarySpecimen.name}
              </span>
              <span>•</span>
              <span>{diagnostics.meshCount} khối</span>
              <span>{diagnostics.triangleCount.toLocaleString()} tam giác</span>
              <span className="font-mono font-semibold text-emerald-700">{diagnostics.fps} FPS</span>
            </div>
          </div>

          {/* Viewport B (Comparison Mode) */}
          {compareMode && (
            <div className="relative flex-1 min-w-0">
              <AnatomyViewport
                ref={viewportBRef}
                specimen={secondarySpecimen}
                importedPackages={importedPackages}
                posture={posture}
                layers={layers}
                renderMode={renderMode}
                explodeAmount={explodeAmount}
                clipAxis={clipAxis}
                clipOffset={clipOffset}
                clipFlip={clipFlip}
                morphValues={secondaryMorphs}
                selectedPartId={secondarySelectedPartId}
                isolatedPartId={null}
                hiddenPartIds={hiddenPartIds}
                passThroughTranslucent={passThroughTranslucent}
                animatePhysiology={animatePhysiology}
                pinMode={false}
                peelMode={false}
                drawMode={false}
                drawColor={drawColor}
                clearDrawNonce={0}
                pins={secondaryPins}
                activePinId={null}
                externalCameraPose={syncCamera ? poseFromA : null}
                onCameraChange={(pose) => {
                  if (syncCamera) setPoseFromB(pose);
                }}
                onSelectPart={handleSelectPartB}
                onPlacePin={() => {}}
                onSelectPin={(pid) => {
                  const found = secondaryPins.find((p) => p.id === pid);
                  if (found) handleSelectPartB(found.partId);
                }}
                onPartsLoaded={(parts) =>
                  setDynamicPartsBySpecimen((prev) => ({ ...prev, [secondarySpecimen.id]: parts }))
                }
              />

              <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2">
                <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-emerald-300 bg-white/90 px-2.5 py-1 text-[11px] shadow-sm backdrop-blur">
                  <span className="font-semibold text-emerald-700">Mẫu B:</span>
                  <span className="text-slate-700">{secondarySpecimen.badge}</span>
                  <button
                    type="button"
                    onClick={() => viewportBRef.current?.resetCamera()}
                    className="ml-1 rounded p-0.5 text-emerald-700 hover:bg-emerald-50"
                    title="Đặt lại camera Mẫu B"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur">
                B: {secondarySpecimen.name}
              </div>
            </div>
          )}

          {/* Drag & Drop GLB Overlay */}
          {isDraggingGlb && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm">
              <div className="rounded-2xl border-2 border-dashed border-sky-400 bg-slate-900/90 px-10 py-8 text-center shadow-2xl">
                <Upload className="mx-auto h-10 w-10 text-sky-400" />
                <div className="mt-3 text-base font-bold text-slate-100">
                  Thả tệp .GLB hoặc .GLTF vào đây
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Hệ thống sẽ tự động chuẩn hóa kích thước, tách lớp cơ quan và kích hoạt mặt cắt 3D
                </p>
              </div>
            </div>
          )}
        </main>

        <InspectorSidebar
          specimen={primarySpecimen}
          selectedPartId={selectedPartId}
          isolatedPartId={isolatedPartId}
          hitsAtCursor={hitsAtCursor}
          onSelectPart={(pid) => handleSelectPartA(pid)}
          onFocusPart={(pid) => viewportARef.current?.focusPart(pid)}
          onToggleIsolatePart={(pid) =>
            setIsolatedPartId((cur) => (cur === pid ? null : pid))
          }
          onPeelPart={handlePeelPart}
          pins={primaryPins}
          activePinId={activePinId}
          pinMode={pinMode}
          onTogglePinMode={() => setPinMode((v) => !v)}
          onSelectPin={(pid) => {
            setActivePinId(pid);
            const found = pins.find((p) => p.id === pid);
            if (found) {
              handleSelectPartA(found.partId);
              viewportARef.current?.focusPart(found.partId);
            }
          }}
          onUpdatePinNote={handleUpdatePinNote}
          onDeletePin={handleDeletePin}
          onExportPins={handleExportPins}
          onImportPins={handleImportPins}
          compareMode={compareMode}
          secondarySpecimen={compareMode ? secondarySpecimen : null}
          secondarySelectedPartId={secondarySelectedPartId}
          quizActive={quizTargetId !== null}
          quizTargetPart={quizTargetId ? primarySpecimen.parts[quizTargetId] ?? null : null}
          quizScore={quizScore}
          quizFeedback={quizFeedback}
          onStartQuizQuestion={(partId) => {
            setQuizTargetId(partId);
            setQuizFeedback(null);
          }}
        />
      </div>
    </div>
  );
}

export default App;
