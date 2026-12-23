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
  onApplyLayerPreset: (
    preset:
      | 'all'
      | 'cardiac_vascular'
      | 'cardiac_valves'
      | 'respiratory_only'
      | 'skeleton'
      | 'xray_viscera'
  ) => void;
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
    <aside className="glass-panel flex h-full w-80 shrink-0 flex-col border-r border-slate-200/90">
      {/* Specimen Summary Card */}
      <div className="border-b border-slate-200/80 bg-gradient-to-b from-sky-50/80 to-transparent p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
            {specimen.badge}
          </span>
          <button
            type="button"
            onClick={onTriggerGlbUpload}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 shadow-2xs hover:border-sky-400 hover:text-sky-700"
            title="Nạp tệp mô hình 3D .glb hoặc .gltf ngoài"
          >
            <Upload className="h-3 w-3" />
            Nạp .GLB
          </button>
        </div>
        <h2 className="mt-2 text-sm font-bold text-slate-900">{specimen.name}</h2>
        <p className="text-[11px] italic text-slate-500">{specimen.scientificName}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{specimen.morphologySummary}</p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => onTabChange('layers')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
            activeTab === 'layers'
              ? 'bg-white text-sky-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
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
              ? 'bg-white text-cyan-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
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
              ? 'bg-white text-violet-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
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
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Cấu hình nhanh
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('all')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left font-medium text-slate-700 shadow-2xs hover:border-sky-400 hover:text-sky-700"
                >
                  Đầy đủ các lớp
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('cardiac_vascular')}
                  className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-left font-semibold text-rose-700 shadow-2xs hover:border-rose-400"
                >
                  Tim mạch &amp; Mạch
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('cardiac_valves')}
                  className="col-span-2 rounded-lg border border-rose-300 bg-gradient-to-r from-rose-50 to-amber-50 px-2.5 py-1.5 text-left font-bold text-rose-800 shadow-2xs hover:border-rose-500"
                  title="Bóc tự động thành tâm thất/tâm nhĩ để xem trực tiếp 4 van tim & cơ nhú đang đập"
                >
                  Mở buồng tim (Xem 4 Van tim &amp; Cơ nhú)
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('respiratory_only')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left font-medium text-slate-700 shadow-2xs hover:border-sky-400 hover:text-sky-700"
                >
                  Phổi &amp; Phế quản
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('skeleton')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left font-medium text-slate-700 shadow-2xs hover:border-sky-400 hover:text-sky-700"
                >
                  Chỉ Hệ Xương
                </button>
                <button
                  type="button"
                  onClick={() => onApplyLayerPreset('xray_viscera')}
                  className="col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left font-medium text-slate-700 shadow-2xs hover:border-sky-400 hover:text-sky-700"
                >
                  Nội tạng xuyên thấu (X-Ray)
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Điều khiển từng hệ cơ quan
              </div>
              {visibleSystems.map((sys) => {
                const st = layers[sys.id];
                return (
                  <div
                    key={sys.id}
                    className={`rounded-xl border border-l-[4px] p-2.5 transition ${
                      st.visible
                        ? 'border-slate-200 bg-white shadow-2xs'
                        : 'border-slate-200/70 bg-slate-100/70 opacity-65'
                    }`}
                    style={{ borderLeftColor: st.visible ? sys.color : '#cbd5e1' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full ring-1 ring-slate-300"
                          style={{ backgroundColor: sys.color }}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-800">
                            {sys.name}
                          </div>
                          <div className="truncate text-[10px] italic text-slate-500">
                            {sys.latinName}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onIsolateLayer(sys.id)}
                          className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 hover:bg-sky-50"
                          title="Cô lập chỉ hiển thị hệ cơ quan này"
                        >
                          Cô lập
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleLayer(sys.id)}
                          className={`rounded p-1 ${
                            st.visible
                              ? 'text-slate-700 hover:bg-slate-100'
                              : 'text-slate-400 hover:bg-slate-200'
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
                      <span className="w-12 text-[10px] font-medium text-slate-500">Độ mờ</span>
                      <input
                        type="range"
                        min={0.08}
                        max={1}
                        step={0.02}
                        value={st.opacity}
                        onChange={(e) => onLayerOpacity(sys.id, parseFloat(e.target.value))}
                        className="h-1.5 flex-1 cursor-pointer rounded-lg bg-slate-200"
                      />
                      <span className="w-8 text-right text-[10px] font-semibold tabular-nums text-slate-700">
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
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
              <div className="mb-2 text-xs font-semibold text-slate-800">
                Tư thế đặt mẫu vật
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => onPostureChange('supine')}
                  className={`rounded-lg border px-2 py-2 font-semibold transition ${
                    posture === 'supine'
                      ? 'border-cyan-500 bg-cyan-50 text-cyan-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  Nằm bàn giải phẫu
                </button>
                <button
                  type="button"
                  onClick={() => onPostureChange('standing')}
                  className={`rounded-lg border px-2 py-2 font-semibold transition ${
                    posture === 'standing'
                      ? 'border-sky-500 bg-sky-50 text-sky-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  Tư thế đứng chuẩn
                </button>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Box className="h-3.5 w-3.5 text-sky-600" />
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
                    className={`rounded-lg border px-2 py-2 font-semibold transition ${
                      renderMode === m.id
                        ? 'border-sky-500 bg-sky-50 text-sky-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Tách rời bộ phận (Exploded View)
                </span>
                <span className="font-mono text-xs font-semibold text-sky-700">
                  {Math.round(explodeAmount * 100)}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Dãn tách các lớp xương, cơ và nội tạng theo trục giải phẫu để quan sát từng khối riêng biệt.
              </p>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeAmount}
                onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
                className="mt-2.5 h-1.5 w-full cursor-pointer rounded-lg bg-slate-200"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Mặt cắt giải phẫu 3D
                </span>
                {clipAxis !== 'none' && (
                  <button
                    type="button"
                    onClick={onClipFlipChange}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium border ${
                      clipFlip
                        ? 'border-cyan-500 bg-cyan-50 text-cyan-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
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
                    className={`rounded-md border py-1.5 font-semibold transition ${
                      clipAxis === ax.id
                        ? 'border-cyan-500 bg-cyan-50 text-cyan-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ax.label}
                  </button>
                ))}
              </div>

              {clipAxis !== 'none' && (
                <div>
                  <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                    <span>Vị trí lát cắt</span>
                    <span className="font-mono font-semibold text-cyan-700">{clipOffset.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    min={clipAxis === 'y' ? 0.05 : -0.7}
                    max={clipAxis === 'y' ? 1.85 : 0.85}
                    step={0.01}
                    value={clipOffset}
                    onChange={(e) => onClipOffsetChange(parseFloat(e.target.value))}
                    className="h-1.5 w-full cursor-pointer rounded-lg bg-slate-200"
                  />
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-rose-500" />
                  <div>
                    <div className="text-xs font-semibold text-slate-800">Mô phỏng sinh lý</div>
                    <div className="text-[11px] text-slate-500">Nhịp tim, hô hấp &amp; chuyển động</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePhysiology}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    animatePhysiology
                      ? 'border border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'bg-slate-200 text-slate-600'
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
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                Tham số biến thiên hình thái
              </div>
              <button
                type="button"
                onClick={onResetMorphs}
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-3 w-3" />
                Mặc định
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Điều chỉnh trực tiếp kích thước, tỷ lệ cá thể hoặc biến thể hình thái trên mô hình 3D hiện tại.
            </p>

            {specimen.morphParams.map((param) => {
              const val = morphValues[param.id] ?? param.defaultValue;
              return (
                <div
                  key={param.id}
                  className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800">{param.label}</span>
                    <span className="rounded bg-violet-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-violet-700">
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
                    className="h-1.5 w-full cursor-pointer rounded-lg bg-slate-200"
                  />
                  <p className="text-[11px] leading-relaxed text-slate-500">{param.description}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
