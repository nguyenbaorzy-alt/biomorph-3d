import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Download,
  ExternalLink,
  EyeOff,
  Focus,
  GitCompare,
  HelpCircle,
  MapPin,
  PlayCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Video,
  XCircle,
} from 'lucide-react';
import { REFERENCE_VIDEOS } from '../data/referenceVideos';
import { HOMOLOGY_LABELS, ORGAN_SYSTEMS } from '../data/specimens';
import {
  AnatomicalPartMeta,
  AnnotationPin,
  RaycastHitLayer,
  SpecimenDefinition,
} from '../types/anatomy';

export type RightTab = 'inspect' | 'pins' | 'compare' | 'quiz' | 'video';

export interface QuizFeedback {
  correct: boolean;
  clickedPartId: string;
  clickedName: string;
  nonce: number;
}

interface InspectorSidebarProps {
  specimen: SpecimenDefinition;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  hitsAtCursor: RaycastHitLayer[];
  onSelectPart: (partId: string | null) => void;
  onFocusPart: (partId: string) => void;
  onToggleIsolatePart: (partId: string) => void;
  onPeelPart: (partId: string) => void;
  pins: AnnotationPin[];
  activePinId: string | null;
  pinMode: boolean;
  onTogglePinMode: () => void;
  onSelectPin: (pinId: string) => void;
  onUpdatePinNote: (pinId: string, label: string, note: string) => void;
  onDeletePin: (pinId: string) => void;
  onExportPins: () => void;
  onImportPins: (jsonText: string) => void;
  compareMode: boolean;
  secondarySpecimen: SpecimenDefinition | null;
  secondarySelectedPartId: string | null;
  quizActive: boolean;
  quizTargetPart: AnatomicalPartMeta | null;
  quizScore: { correct: number; total: number; streak: number };
  quizFeedback: QuizFeedback | null;
  onStartQuizQuestion: (partId: string | null) => void;
}

export const InspectorSidebar: React.FC<InspectorSidebarProps> = ({
  specimen,
  selectedPartId,
  isolatedPartId,
  hitsAtCursor,
  onSelectPart,
  onFocusPart,
  onToggleIsolatePart,
  onPeelPart,
  pins,
  activePinId,
  pinMode,
  onTogglePinMode,
  onSelectPin,
  onUpdatePinNote,
  onDeletePin,
  onExportPins,
  onImportPins,
  compareMode,
  secondarySpecimen,
  secondarySelectedPartId,
  quizActive,
  quizTargetPart,
  quizScore,
  quizFeedback,
  onStartQuizQuestion,
}) => {
  const [rightTab, setRightTab] = useState<RightTab>('inspect');
  const [partSearch, setPartSearch] = useState('');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [videoFilter, setVideoFilter] = useState<'recommended' | 'human' | 'animal' | 'blender'>(
    'recommended'
  );

  const selectedPart = selectedPartId ? specimen.parts[selectedPartId] : null;
  const partList = useMemo(() => Object.values(specimen.parts), [specimen.parts]);

  const filteredParts = useMemo(() => {
    if (!partSearch.trim()) return partList;
    const q = partSearch.trim().toLowerCase();
    return partList.filter(
      (p) => p.name.toLowerCase().includes(q) || p.latinName.toLowerCase().includes(q)
    );
  }, [partList, partSearch]);
  const displayedParts = filteredParts.slice(0, 80);

  const secondaryPart = (() => {
    if (!compareMode || !secondarySpecimen) return null;
    if (secondarySelectedPartId && secondarySpecimen.parts[secondarySelectedPartId]) {
      return secondarySpecimen.parts[secondarySelectedPartId];
    }
    if (selectedPart) {
      return (
        Object.values(secondarySpecimen.parts).find(
          (p) => p.homologyGroup === selectedPart.homologyGroup
        ) ?? null
      );
    }
    return null;
  })();

  const activePin = pins.find((p) => p.id === activePinId) ?? null;

  const handlePinFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then(onImportPins);
    e.target.value = '';
  };

  const pickRandomQuizPartId = (): string | null => {
    const candidates = partList.filter((p) => p.system !== 'integument' && p.name.length > 2);
    const pool = candidates.length > 0 ? candidates : partList;
    if (pool.length === 0) return null;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return chosen.id;
  };

  const filteredVideos = useMemo(() => {
    const targetCat = specimen.category === 'human' ? 'human' : 'animal';
    return REFERENCE_VIDEOS.filter((v) => {
      if (videoFilter === 'recommended') {
        if (v.category !== targetCat && v.category !== 'blender') return false;
        if (selectedPart && !v.systems.includes('all')) {
          return v.systems.includes(selectedPart.system) || v.category === targetCat;
        }
        return true;
      }
      return v.category === videoFilter;
    });
  }, [videoFilter, specimen.category, selectedPart]);

  const activeVideo = REFERENCE_VIDEOS.find((v) => v.id === activeVideoId) ?? null;

  return (
    <aside className="glass-panel flex h-full w-92 shrink-0 flex-col border-l border-slate-200/90">
      {/* 5-Tab Bar */}
      <div className="grid grid-cols-5 border-b border-slate-200 bg-slate-100/80 p-1 text-[11px] font-semibold">
        <button
          type="button"
          onClick={() => setRightTab('inspect')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 transition ${
            rightTab === 'inspect'
              ? 'bg-white text-sky-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Crosshair className="h-3.5 w-3.5" />
          Chi tiết
        </button>
        <button
          type="button"
          onClick={() => setRightTab('pins')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 transition ${
            rightTab === 'pins'
              ? 'bg-white text-amber-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          Ghim ({pins.length})
        </button>
        <button
          type="button"
          onClick={() => setRightTab('compare')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 transition ${
            rightTab === 'compare'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <GitCompare className="h-3.5 w-3.5" />
          Đối chiếu
        </button>
        <button
          type="button"
          onClick={() => setRightTab('quiz')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 transition ${
            rightTab === 'quiz'
              ? 'bg-white text-violet-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Quiz
        </button>
        <button
          type="button"
          onClick={() => setRightTab('video')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 transition ${
            rightTab === 'video'
              ? 'bg-white text-rose-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Video className="h-3.5 w-3.5" />
          Video
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {rightTab === 'inspect' && (
          <>
            {selectedPart ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                        <span
                          className="h-2 w-2 rounded-full ring-1 ring-slate-300"
                          style={{
                            backgroundColor:
                              ORGAN_SYSTEMS.find((s) => s.id === selectedPart.system)?.color ??
                              '#94a3b8',
                          }}
                        />
                        {ORGAN_SYSTEMS.find((s) => s.id === selectedPart.system)?.name}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                        {selectedPart.name}
                      </h3>
                      <p className="text-[11px] italic text-slate-500">{selectedPart.latinName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPart(null)}
                      className="rounded px-2 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-white hover:text-slate-900"
                    >
                      Danh sách
                    </button>
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onFocusPart(selectedPart.id)}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-sky-300 bg-white py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                    >
                      <Focus className="h-3.5 w-3.5" />
                      Phóng to
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleIsolatePart(selectedPart.id)}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                        isolatedPartId === selectedPart.id
                          ? 'border-amber-400 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {isolatedPartId === selectedPart.id ? 'Bỏ cô lập' : 'Cô lập'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onPeelPart(selectedPart.id)}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-rose-300 bg-rose-50 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      title="Bóc / ẩn riêng bộ phận này để nhìn lớp bên dưới"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      Bóc ra
                    </button>
                  </div>
                </div>

                {hitsAtCursor.length > 1 && (
                  <div className="rounded-xl border border-cyan-200 bg-cyan-50/50 p-2.5">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-cyan-800">
                      Các lớp chồng tại điểm vừa nhấp ({hitsAtCursor.length})
                    </div>
                    <div className="max-h-36 space-y-1 overflow-y-auto">
                      {hitsAtCursor.map((h, i) => {
                        const hp = specimen.parts[h.partId];
                        if (!hp) return null;
                        const active = h.partId === selectedPart.id;
                        return (
                          <div
                            key={`${h.partId}_${i}`}
                            className={`flex items-center justify-between gap-1 rounded-md border px-2 py-1 text-[11px] ${
                              active
                                ? 'border-sky-400 bg-white font-semibold text-sky-800'
                                : 'border-slate-200/80 bg-white/80 text-slate-700 hover:border-sky-300'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectPart(h.partId)}
                              className="min-w-0 flex-1 truncate text-left"
                              title={`${hp.name} (${hp.latinName})`}
                            >
                              {i + 1}. {hp.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => onPeelPart(h.partId)}
                              className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 hover:bg-rose-50"
                              title="Bóc riêng lớp này"
                            >
                              Bóc
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-1.5">
                  {selectedPart.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs"
                    >
                      <span className="text-slate-500">{m.label}</span>
                      <span className="font-semibold text-slate-800">{m.value}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 text-xs leading-relaxed">
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-sky-700">
                      Chức năng &amp; Tổng quan
                    </div>
                    <p className="text-slate-700">{selectedPart.summary}</p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-cyan-700">
                      Cấu trúc giải phẫu chi tiết
                    </div>
                    <p className="text-slate-600">{selectedPart.structureDetails}</p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                      Đặc thù theo loài / biến thể
                    </div>
                    <p className="text-slate-600">{selectedPart.speciesNotes}</p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-violet-700">
                      Biến thiên cá thể &amp; Bệnh lý
                    </div>
                    <p className="text-slate-600">{selectedPart.pathologyOrVariation}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-slate-700">
                  Nhấp trực tiếp lên mô hình 3D hoặc tìm kiếm bên dưới để xem giải phẫu chi tiết.
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Danh mục bộ phận ({filteredParts.length})
                </div>
                {partList.length > 10 && (
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={partSearch}
                      onChange={(e) => setPartSearch(e.target.value)}
                      placeholder="Tìm tên bộ phận / Latinh / mã..."
                      className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  {displayedParts.map((part) => {
                    const sys = ORGAN_SYSTEMS.find((s) => s.id === part.system);
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => {
                          onSelectPart(part.id);
                          onFocusPart(part.id);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left shadow-2xs transition hover:border-sky-400 hover:bg-sky-50/50"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-800">
                            {part.name}
                          </div>
                          <div className="truncate text-[10px] italic text-slate-500">
                            {part.latinName}
                          </div>
                        </div>
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-slate-300"
                          style={{ backgroundColor: sys?.color ?? '#94a3b8' }}
                          title={sys?.name}
                        />
                      </button>
                    );
                  })}
                  {filteredParts.length > 80 && (
                    <div className="py-2 text-center text-[11px] text-slate-500">
                      Hiển thị 80 / {filteredParts.length} kết quả — nhập từ khóa để thu hẹp.
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {rightTab === 'pins' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={onTogglePinMode}
              className={`flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs font-semibold transition ${
                pinMode
                  ? 'border-amber-500 bg-amber-50 text-amber-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-amber-400'
              }`}
            >
              <Plus className="h-4 w-4" />
              {pinMode
                ? 'Đang bật chế độ ghim — Nhấp lên 3D để đặt'
                : 'Đặt ghim chú thích mới lên mô hình 3D'}
            </button>

            <div className="flex gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={onExportPins}
                className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-1.5 font-medium text-slate-700 hover:text-slate-950"
              >
                <Download className="h-3.5 w-3.5" />
                Xuất JSON
              </button>
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-1.5 font-medium text-slate-700 hover:text-slate-950">
                <Upload className="h-3.5 w-3.5" />
                Nạp JSON
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handlePinFileUpload}
                />
              </label>
            </div>

            {activePin && (
              <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-amber-800">
                    Chỉnh sửa chú thích ghim
                  </span>
                  {activePin.author === 'user' && (
                    <button
                      type="button"
                      onClick={() => onDeletePin(activePin.id)}
                      className="rounded p-1 text-rose-600 hover:bg-rose-100"
                      title="Xóa ghim này"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={activePin.label}
                  onChange={(e) => onUpdatePinNote(activePin.id, e.target.value, activePin.note)}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
                  placeholder="Tiêu đề ghim..."
                />
                <textarea
                  rows={3}
                  value={activePin.note}
                  onChange={(e) => onUpdatePinNote(activePin.id, activePin.label, e.target.value)}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-amber-500 focus:outline-none"
                  placeholder="Ghi chú học tập..."
                />
              </div>
            )}

            <div className="space-y-1.5">
              {pins.map((pin, idx) => (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => {
                    onSelectPin(pin.id);
                    onSelectPart(pin.partId);
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition ${
                    pin.id === activePinId
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-800">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-slate-800">
                        {pin.label}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {pin.author === 'preset' ? 'Mẫu chuẩn' : 'Cá nhân'}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">{pin.note}</p>
                  </div>
                </button>
              ))}
              {pins.length === 0 && (
                <p className="py-4 text-center text-xs text-slate-400">
                  Chưa có ghim chú thích nào cho mẫu vật này.
                </p>
              )}
            </div>
          </div>
        )}

        {rightTab === 'compare' && (
          <div className="space-y-3">
            {!compareMode || !secondarySpecimen ? (
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-600">
                Bật chế độ <strong className="text-emerald-700">So sánh Song song</strong> ở thanh công cụ phía trên để đặt hai mẫu vật cạnh nhau và đối chiếu cơ quan tương đồng.
              </div>
            ) : (
              <>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                    Đối chiếu hình thái tổng thể
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-2">
                      <div className="text-[10px] font-semibold text-sky-700">Mẫu A (Trái)</div>
                      <div className="font-semibold text-slate-900">{specimen.name}</div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {specimen.morphologySummary}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-2">
                      <div className="text-[10px] font-semibold text-emerald-700">Mẫu B (Phải)</div>
                      <div className="font-semibold text-slate-900">{secondarySpecimen.name}</div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {secondarySpecimen.morphologySummary}
                      </div>
                    </div>
                  </div>
                </div>

                {selectedPart && secondaryPart ? (
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-cyan-700">
                      Cơ quan tương đồng:{' '}
                      {HOMOLOGY_LABELS[selectedPart.homologyGroup] ?? selectedPart.homologyGroup}
                    </div>
                    <div className="space-y-2">
                      <div className="rounded-lg border border-sky-200 bg-sky-50/50 p-2.5">
                        <div className="font-semibold text-sky-800">
                          {specimen.badge}: {selectedPart.name}
                        </div>
                        <p className="mt-1 text-slate-700">{selectedPart.speciesNotes}</p>
                      </div>
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5">
                        <div className="font-semibold text-emerald-800">
                          {secondarySpecimen.badge}: {secondaryPart.name}
                        </div>
                        <p className="mt-1 text-slate-700">{secondaryPart.speciesNotes}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-500">
                    Nhấp vào bất kỳ bộ phận nào trên Mẫu A hoặc Mẫu B để xem bảng phân tích tương đồng giải phẫu.
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {rightTab === 'quiz' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-violet-800">
                  <Sparkles className="h-4 w-4" />
                  Kiểm tra Giải phẫu 3D
                </div>
                <span className="rounded-full border border-violet-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                  Điểm: {quizScore.correct}/{quizScore.total} · Chuỗi {quizScore.streak}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Hệ thống sẽ nêu tên bộ phận trên mẫu vật hiện tại. Hãy xoay/bóc tách lớp và{' '}
                <strong className="text-slate-900">nhấp trực tiếp lên đúng bộ phận</strong> trong khung nhìn 3D!
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => onStartQuizQuestion(pickRandomQuizPartId())}
                  disabled={partList.length === 0}
                  className="flex-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
                >
                  {quizActive ? 'Đổi câu hỏi mới' : 'Bắt đầu Quiz'}
                </button>
                {quizActive && (
                  <button
                    type="button"
                    onClick={() => onStartQuizQuestion(null)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Dừng
                  </button>
                )}
              </div>
            </div>

            {quizActive && quizTargetPart && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-2xs">
                <div className="text-[11px] font-bold uppercase tracking-wide text-cyan-700">
                  Hãy tìm và nhấp chọn trên mô hình 3D:
                </div>
                <div className="text-base font-bold text-slate-900">{quizTargetPart.name}</div>
                <div className="italic text-slate-500">{quizTargetPart.latinName}</div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-700">
                  Hệ cơ quan:{' '}
                  <strong className="text-sky-700">
                    {ORGAN_SYSTEMS.find((s) => s.id === quizTargetPart.system)?.name}
                  </strong>
                  <div className="mt-1 text-slate-600">{quizTargetPart.summary}</div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onFocusPart(quizTargetPart.id)}
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-sky-300 bg-sky-50 py-1.5 font-semibold text-sky-700 hover:bg-sky-100"
                  >
                    <Focus className="h-3.5 w-3.5" />
                    Gợi ý góc nhìn
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartQuizQuestion(pickRandomQuizPartId())}
                    className="flex-1 rounded-lg border border-slate-300 bg-white py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Bỏ qua
                  </button>
                </div>

                {quizFeedback && (
                  <div
                    className={`flex items-start gap-2 rounded-lg border p-2.5 ${
                      quizFeedback.correct
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-rose-300 bg-rose-50 text-rose-800'
                    }`}
                  >
                    {quizFeedback.correct ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <div>
                      <div className="font-semibold">
                        {quizFeedback.correct
                          ? 'Chính xác!'
                          : `Chưa đúng — bạn vừa chọn "${quizFeedback.clickedName}"`}
                      </div>
                      {quizFeedback.correct && (
                        <button
                          type="button"
                          onClick={() => onStartQuizQuestion(pickRandomQuizPartId())}
                          className="mt-1 font-semibold text-emerald-700 underline hover:text-emerald-900"
                        >
                          Chuyển sang câu tiếp theo →
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {rightTab === 'video' && (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-1 text-[11px]">
              {(
                [
                  { id: 'recommended', label: 'Đề xuất' },
                  { id: 'human', label: 'Người' },
                  { id: 'animal', label: 'Động vật' },
                  { id: 'blender', label: 'Blender' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setVideoFilter(f.id)}
                  className={`rounded-md border py-1.5 font-semibold transition ${
                    videoFilter === f.id
                      ? 'border-rose-400 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {activeVideo && (
              <div className="overflow-hidden rounded-xl border border-rose-200 bg-white shadow-sm">
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
                <div className="p-2.5 text-xs">
                  <div className="font-semibold text-slate-900">{activeVideo.title}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{activeVideo.source}</span>
                    <a
                      href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-rose-600 hover:underline"
                    >
                      Mở trên YouTube
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              {filteredVideos.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setActiveVideoId(vid.id)}
                  className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition ${
                    activeVideoId === vid.id
                      ? 'border-rose-400 bg-rose-50/70'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-800">{vid.title}</div>
                    <div className="text-[10px] font-medium text-rose-600">{vid.source}</div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                      {vid.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
