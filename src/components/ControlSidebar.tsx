import React from 'react';
import {
  Activity,
  Box,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Layers,
  RotateCcw,
  Scissors,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ORGAN_SYSTEMS } from '../data/specimens';
import {
  ClipAxis,
  LayerState,
  OrganSystemId,
  PostureMode,
  RenderMode,
  SpecimenDefinition,
} from '../types/anatomy';

export type LeftTab = 'layers' | 'dissect' | 'morph';

interface ControlSidebarProps {
  activeTab: LeftTab;
  onTabChange: (tab: LeftTab) => void;
  specimen: SpecimenDefinition;
  posture: PostureMode;
  onPostureChange: (posture: PostureMode) => void;
  layers: LayerState;
  onToggleLayer: (id: OrganSystemId) => void;
  onLayerOpacity: (id: OrganSystemId, opacity: number) => void;
  onIsolateLayer: (id: OrganSystemId | null) => void;
  onApplyLayerPreset: (preset: 'all' | 'skeleton' | 'xray_viscera' | 'neuro_vascular') => void;
  renderMode: RenderMode;
  onRenderModeChange: (mode: RenderMode) => void;
  explodeAmount: number;
  onExplodeChange: (val: number) => void;
  clipAxis: ClipAxis;
  onClipAxisChange: (axis: ClipAxis) => void;
  clipOffset: number;
  onClipOffsetChange: (offset: number) => void;
  clipFlip: boolean;
  onClipFlipChange: () => void;
  animatePhysiology: boolean;
  onTogglePhysiology: () => void;
  morphValues: Record<string, number>;
  onMorphChange: (paramId: string, val: number) => void;
  onResetMorphs: () => void;
  onTriggerGlbUpload: () => void;
}

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  activeTab,
  onTabChange,
  specimen,
  posture,
  onPostureChange,
  layers,
  onToggleLayer,
  onLayerOpacity,
  onIsolateLayer,
  onApplyLayerPreset,
  renderMode,
  onRenderModeChange,
  explodeAmount,
  onExplodeChange,
  clipAxis,
  onClipAxisChange,
  clipOffset,
  onClipOffsetChange,
  clipFlip,
  onClipFlipChange,
  animatePhysiology,
  onTogglePhysiology,
  morphValues,
  onMorphChange,
  onResetMorphs,
  onTriggerGlbUpload,
}) => {
  const visibleSystems = ORGAN_SYSTEMS.filter(
    (sys) => sys.id !== 'custom' || specimen.category === 'imported'
  );

  return (
    <aside className="glass-panel flex h-full w-80 shrink-0 flex-col border-r border-slate-800/80">
      {/* Specimen Summary Card */}
      <div className="border-b border-slate-800/80 bg-gradient-to-b from-sky-950/25 to-transparent p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
            {specimen.badge}
          </span>
          <button
            type="button"
            onClick={onTriggerGlbUpload}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:border-sky-500/50 hover:text-sky-300"
            title="Nạp tệp mô hình 3D .glb hoặc .gltf ngoài"
          >
            <Upload className="h-3 w-3" />
            Nạp .GLB
          </button>
        </div>
        <h2 className="mt-2 text-sm font-semibold text-slate-100">{specimen.name}</h2>
        <p className="text-[11px] italic text-slate-400">{specimen.scientificName}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{specimen.morphologySummary}</p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/50 p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => onTabChange('layers')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
            activeTab === 'layers'
              ? 'bg-sky-500/20 text-sky-300 shadow-inner'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Hệ lớp
        </button>
        <button
          type="button"
          onClick={() => onTabChange('dissect')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
            activeTab === 'dissect'
              ? 'bg-cyan-500/20 text-cyan-300 shadow-inner'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scissors className="h-3.5 w-3.5" />
          Bóc tách
        </button>
        <button
          type="button"
          onClick={() => onTabChange('morph')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
            activeTab === 'morph'
              ? 'bg-violet-500/20 text-violet-300 shadow-inner'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          Biến thể
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {activeTab === 'layers' && (
          <>
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Cấu hình nhanh
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('all')}
                  className="rounded-md border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-left text-slate-200 hover:border-sky-500/50"
                >
                  Đầy đủ các lớp
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('skeleton')}
                  className="rounded-md border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-left text-slate-200 hover:border-sky-500/50"
                >
                  Chỉ Hệ Xương
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('xray_viscera')}
                  className="rounded-md border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-left text-slate-200 hover:border-sky-500/50"
                >
                  Nội tạng xuyên thấu
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('neuro_vascular')}
                  className="rounded-md border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-left text-slate-200 hover:border-sky-500/50"
                >
                  Mạch & Thần kinh
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Điều khiển từng hệ cơ quan
              </div>
              {visibleSystems.map((sys) => {
                const st = layers[sys.id];
                return (
                  <div
                    key={sys.id}
                    className={`rounded-xl border border-l-[3px] p-2.5 transition ${
                      st.visible
                        ? 'border-slate-700/80 bg-slate-800/50 shadow-sm'
                        : 'border-slate-800/70 bg-slate-900/40 opacity-60'
                    }`}
                    style={{ borderLeftColor: st.visible ? sys.color : '#334155' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full ring-1 ring-white/25"
                          style={{ backgroundColor: sys.color }}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-100">
                            {sys.name}
                          </div>
                          <div className="truncate text-[10px] italic text-slate-400">
                            {sys.latinName}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onIsolateLayer(sys.id)}
                          className="rounded px-1.5 py-0.5 text-[10px] font-medium text-sky-300 hover:bg-sky-500/15"
                          title="Cô lập chỉ hiển thị hệ cơ quan này"
                        >
                          Cô lập
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleLayer(sys.id)}
                          className={`rounded p-1 ${
                            st.visible
                              ? 'text-slate-200 hover:bg-slate-700'
                              : 'text-slate-500 hover:bg-slate-800'
                          }`}
                          title={st.visible ? 'Ẩn lớp này' : 'Hiện lớp này'}
                        >
                          {st.visible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 w-12">Độ mờ</span>
                      <input
                        type="range"
                        min={0.08}
                        max={1}
                        step={0.02}
                        value={st.opacity}
                        onChange={(e) => onLayerOpacity(sys.id, parseFloat(e.target.value))}
                        className="h-1.5 flex-1 cursor-pointer rounded-lg bg-slate-700"
                      />
                      <span className="w-8 text-right text-[10px] tabular-nums text-slate-300">
                        {Math.round(st.opacity * 100)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'dissect' && (
          <>
            {/* Posture on Dissection Table */}
            <div className="rounded-lg border border-slate-800 bg-slate-800/45 p-3">
              <div className="mb-2 text-xs font-semibold text-slate-100">
                Tư thế đặt mẫu vật
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => onPostureChange('supine')}
                  className={`rounded-md border px-2 py-2 font-medium transition ${
                    posture === 'supine'
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  Nằm bàn giải phẫu
                </button>
                <button
                  type="button"
                  onClick={() => onPostureChange('standing')}
                  className={`rounded-md border px-2 py-2 font-medium transition ${
                    posture === 'standing'
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  Tư thế đứng chuẩn
                </button>
              </div>
            </div>

            {/* Render Mode */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Box className="h-3.5 w-3.5 text-sky-400" />
                Chế độ kết xuất mô hình
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    { id: 'shaded', label: 'Vật lý PBR' },
                    { id: 'xray', label: 'X-Ray' },
                    { id: 'wireframe', label: 'Lưới 3D' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onRenderModeChange(m.id)}
                    className={`rounded-md border px-2 py-2 font-medium transition ${
                      renderMode === m.id
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Exploded View */}
            <div className="rounded-lg border border-slate-800 bg-slate-800/45 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-100">
                  Tách rời bộ phận (Exploded View)
                </span>
                <span className="text-xs font-mono text-cyan-300">
                  {Math.round(explodeAmount * 100)}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Dãn tách các lớp xương, cơ và nội tạng theo trục giải phẫu để quan sát từng khối riêng biệt.
              </p>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeAmount}
                onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
                className="mt-2.5 h-1.5 w-full cursor-pointer rounded-lg bg-slate-700"
              />
            </div>

            {/* 3D Cross-Section Clipping Plane */}
            <div className="rounded-lg border border-slate-800 bg-slate-800/45 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-100">
                  Mặt cắt giải phẫu 3D
                </span>
                {clipAxis !== 'none' && (
                  <button
                    type="button"
                    onClick={onClipFlipChange}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] border ${
                      clipFlip
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-800 text-slate-300'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3 w-3" />
                    Đảo chiều cắt
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1 text-[11px]">
                {(
                  [
                    { id: 'none', label: 'Tắt' },
                    { id: 'x', label: 'Dọc X' },
                    { id: 'y', label: 'Ngang Y' },
                    { id: 'z', label: 'Trán Z' },
                  ] as const
                ).map((ax) => (
                  <button
                    key={ax.id}
                    type="button"
                    onClick={() => onClipAxisChange(ax.id)}
                    className={`rounded border py-1.5 font-medium transition ${
                      clipAxis === ax.id
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {ax.label}
                  </button>
                ))}
              </div>

              {clipAxis !== 'none' && (
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Vị trí lát cắt</span>
                    <span className="font-mono text-cyan-300">{clipOffset.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    min={clipAxis === 'y' ? 0.05 : -0.7}
                    max={clipAxis === 'y' ? 1.85 : 0.85}
                    step={0.01}
                    value={clipOffset}
                    onChange={(e) => onClipOffsetChange(parseFloat(e.target.value))}
                    className="h-1.5 w-full cursor-pointer rounded-lg bg-slate-700"
                  />
                </div>
              )}
            </div>

            {/* Physiology Simulation */}
            <div className="rounded-lg border border-slate-800 bg-slate-800/45 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-rose-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-100">Mô phỏng sinh lý</div>
                    <div className="text-[11px] text-slate-400">Nhịp tim, hô hấp & chuyển động</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePhysiology}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    animatePhysiology
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {animatePhysiology ? 'Đang chạy' : 'Tạm dừng'}
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'morph' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                Tham số biến thiên hình thái
              </div>
              <button
                type="button"
                onClick={onResetMorphs}
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-800"
              >
                <RotateCcw className="h-3 w-3" />
                Mặc định
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Điều chỉnh trực tiếp kích thước, tỷ lệ cá thể hoặc biến thể bệnh lý trên mô hình 3D hiện tại theo thời gian thực.
            </p>

            {specimen.morphParams.map((param) => {
              const val = morphValues[param.id] ?? param.defaultValue;
              return (
                <div
                  key={param.id}
                  className="rounded-lg border border-slate-800 bg-slate-800/50 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{param.label}</span>
                    <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-[11px] text-violet-300">
                      {val.toFixed(2)}
                      {param.unit ?? ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    value={val}
                    onChange={(e) => onMorphChange(param.id, parseFloat(e.target.value))}
                    className="h-1.5 w-full cursor-pointer rounded-lg bg-slate-700"
                  />
                  <p className="text-[11px] leading-relaxed text-slate-400">{param.description}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
