import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ArrowLeftRight,
  Plus,
  X,
  Trash2,
  LayoutList,
  LayoutGrid,
  Waves,
  Bike,
  Footprints,
  Dumbbell,
  Zap,
  Moon,
  Watch,
} from 'lucide-react';
import {
  AthleteProfile,
  SportType,
  TrainingWeek,
  Workout,
  WorkoutStatus,
} from '../types/triathlon';
import { WORKOUT_CATALOG, WorkoutTemplate } from '../data/workoutCatalog';

interface WeekCalendarProps {
  currentWeek: TrainingWeek;
  profile?: AthleteProfile;
  onSelectWorkout: (workout: Workout) => void;
  onToggleWorkoutStatus: (workoutId: string, currentStatus: WorkoutStatus) => void;
  onSwapWorkouts?: (workoutId: string, targetDay: number, mode: 'swap' | 'move') => void;
  onAddWorkoutToDay?: (dayOfWeek: number, template?: WorkoutTemplate) => void;
  onDeleteWorkout?: (workoutId: string) => void;
}

const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const DAY_SHORT = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];

export function getSportMeta(sport: SportType) {
  switch (sport) {
    case 'swim':
      return {
        label: 'Nage',
        color: '#06B6D4',
        textClass: 'text-[#06B6D4]',
        bgSoft: 'bg-[#06B6D4]/15 border-[#06B6D4]/30',
        dotClass: 'bg-[#06B6D4]',
        Icon: Waves,
      };
    case 'bike':
      return {
        label: 'Vélo',
        color: '#F97316',
        textClass: 'text-[#F97316]',
        bgSoft: 'bg-[#F97316]/15 border-[#F97316]/30',
        dotClass: 'bg-[#F97316]',
        Icon: Bike,
      };
    case 'run':
      return {
        label: 'Course',
        color: '#10B981',
        textClass: 'text-[#10B981]',
        bgSoft: 'bg-[#10B981]/15 border-[#10B981]/30',
        dotClass: 'bg-[#10B981]',
        Icon: Footprints,
      };
    case 'brick':
      return {
        label: 'Brique',
        color: '#A855F7',
        textClass: 'text-[#A855F7]',
        bgSoft: 'bg-[#A855F7]/15 border-[#A855F7]/30',
        dotClass: 'bg-[#A855F7]',
        Icon: Zap,
      };
    case 'strength':
      return {
        label: 'Muscu',
        color: '#8B5CF6',
        textClass: 'text-[#8B5CF6]',
        bgSoft: 'bg-[#8B5CF6]/15 border-[#8B5CF6]/30',
        dotClass: 'bg-[#8B5CF6]',
        Icon: Dumbbell,
      };
    default:
      return {
        label: 'Repos',
        color: '#64748B',
        textClass: 'text-[#94A3B8]',
        bgSoft: 'bg-[#1E293B]/60 border-[#222D3E]',
        dotClass: 'bg-[#64748B]',
        Icon: Moon,
      };
  }
}

export const WeekCalendar: React.FC<WeekCalendarProps> = ({
  currentWeek,
  onSelectWorkout,
  onToggleWorkoutStatus,
  onSwapWorkouts,
  onAddWorkoutToDay,
  onDeleteWorkout,
}) => {
  const [viewLayout, setViewLayout] = useState<'timeline' | 'grid_7col'>('timeline');
  const [dragOverDay, setDragOverDay] = useState<number | null>(null);
  const [activeSwapWorkout, setActiveSwapWorkout] = useState<Workout | null>(null);
  const [quickAddDay, setQuickAddDay] = useState<number | null>(null);
  const [quickAddSportFilter, setQuickAddSportFilter] = useState<SportType>('strength');

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  const getDayNumberStr = (dateStr: string, fallbackIndex: number) => {
    if (!dateStr) return String(fallbackIndex + 1).padStart(2, '0');
    const parts = dateStr.split('-');
    return parts[2] ? String(parseInt(parts[2], 10)) : String(fallbackIndex + 1);
  };

  return (
    <div className="space-y-3">
      {/* Section Header + Desktop Layout Switcher */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
          Programme de la semaine
        </h3>

        <div className="hidden lg:flex items-center bg-[#131A26] p-1 rounded-xl border border-[#222D3E]">
          <button
            type="button"
            onClick={() => setViewLayout('timeline')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1.5 transition ${
              viewLayout === 'timeline'
                ? 'bg-[#F97316]/15 text-[#FF7A1A]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" />
            <span>Liste</span>
          </button>
          <button
            type="button"
            onClick={() => setViewLayout('grid_7col')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1.5 transition ${
              viewLayout === 'grid_7col'
                ? 'bg-[#F97316]/15 text-[#FF7A1A]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grille</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODE 1 (DEFAULT): CLEAN ATHLETIC CARD TIMELINE (MOBILE-FIRST + PC)    */}
      {/* ===================================================================== */}
      {viewLayout === 'timeline' && (
        <div className="tt-card divide-y divide-[#222D3E]/70 overflow-hidden">
          {DAY_NAMES.map((dayName, index) => {
            const dayNum = index + 1;
            const rawDayWorkouts = currentWeek.workouts.filter((w) => w.dayOfWeek === dayNum);
            const activeDayWorkouts = rawDayWorkouts.filter((w) => w.sport !== 'rest');
            const dayDate = rawDayWorkouts[0]?.date || '';
            const isToday = dayDate === todayIso;
            const isRestDay = activeDayWorkouts.length === 0;
            const dayNumberLabel = getDayNumberStr(dayDate, index);

            return (
              <div
                key={dayNum}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverDay !== dayNum) setDragOverDay(dayNum);
                }}
                onDragLeave={(e) => {
                  if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                  setDragOverDay(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverDay(null);
                  const draggedId = e.dataTransfer.getData('text/plain');
                  if (draggedId && onSwapWorkouts) {
                    onSwapWorkouts(draggedId, dayNum, 'move');
                  }
                }}
                className={`px-3 sm:px-5 py-3 transition-colors ${
                  dragOverDay === dayNum
                    ? 'bg-[#F97316]/10'
                    : isToday
                      ? 'bg-[#F97316]/[0.06]'
                      : 'hover:bg-[#172030]/60'
                }`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  {/* LEFT: Compact Vertical Date Badge (ex. 18 / VEN) */}
                  <div className="flex flex-col items-center shrink-0 pt-0.5">
                    <div
                      className={`w-12 py-1.5 rounded-2xl flex flex-col items-center justify-center border tabular-nums ${
                        isToday
                          ? 'bg-[#F97316] text-[#0B0F17] border-[#F97316] shadow-accent-glow'
                          : 'bg-[#0E1420] text-[#F8FAFC] border-[#222D3E]'
                      }`}
                    >
                      <span className="text-base font-black leading-none">{dayNumberLabel}</span>
                      <span
                        className={`text-[10px] font-bold tracking-wider mt-0.5 ${
                          isToday ? 'text-[#0B0F17]/80' : 'text-[#94A3B8]'
                        }`}
                      >
                        {DAY_SHORT[index]}
                      </span>
                    </div>
                  </div>

                  {/* CENTER + RIGHT: Workout(s) or Rest Row */}
                  <div className="flex-1 min-w-0 space-y-2">
                    {isRestDay ? (
                      <div className="min-h-[48px] flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#0E1420] border border-[#222D3E] flex items-center justify-center shrink-0">
                            <Moon className="w-4 h-4 text-[#64748B]" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#94A3B8] truncate">
                              Repos & Récupération
                            </div>
                          </div>
                        </div>

                        {onAddWorkoutToDay && (
                          <button
                            type="button"
                            onClick={() => {
                              setQuickAddSportFilter('strength');
                              setQuickAddDay(dayNum);
                            }}
                            aria-label={`Ajouter une séance ${dayName}`}
                            className="w-11 h-11 rounded-xl bg-[#0E1420] hover:bg-[#192232] border border-[#222D3E] flex items-center justify-center text-[#94A3B8] hover:text-[#F97316] transition shrink-0"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ) : (
                      activeDayWorkouts.map((wo) => {
                        const meta = getSportMeta(wo.sport);
                        const isDone = wo.status === 'completed';
                        const IconComp = meta.Icon;

                        return (
                          <div
                            key={wo.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', wo.id);
                              e.dataTransfer.effectAllowed = 'move';
                            }}
                            onClick={() => onSelectWorkout(wo)}
                            className="group min-h-[52px] flex items-center justify-between gap-2.5 cursor-pointer rounded-2xl p-1.5 -m-1.5 hover:bg-[#0E1420]/70 transition"
                          >
                            {/* Center: Discipline Icon + Short Title */}
                            <div className="flex items-center space-x-3 min-w-0 flex-1">
                              <div
                                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.bgSoft}`}
                              >
                                <IconComp className={`w-5 h-5 ${meta.textClass}`} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center space-x-1.5">
                                  <h4
                                    className={`text-sm font-bold truncate transition ${
                                      isDone
                                        ? 'text-[#94A3B8] line-through decoration-[#10B981]/60'
                                        : 'text-[#F8FAFC] group-hover:text-[#FF7A1A]'
                                    }`}
                                  >
                                    {wo.title}
                                  </h4>
                                </div>
                                <div className="flex items-center space-x-2 text-[11px] text-[#94A3B8] mt-0.5 tabular-nums">
                                  <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                                  <span>•</span>
                                  <span className="font-mono">{wo.targetZone}</span>
                                  {wo.garminActivity && (
                                    <span className="inline-flex items-center space-x-0.5 text-[#10B981] font-medium">
                                      <Watch className="w-3 h-3" />
                                      <span className="hidden sm:inline">Sync</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Right: Duration + Status Toggle + Quick Actions */}
                            <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
                              <span className="text-xs sm:text-sm font-bold font-mono text-[#F8FAFC] tabular-nums pr-1">
                                {wo.durationMinutes} min
                              </span>

                              {/* Desktop-only subtle swap / delete */}
                              {onSwapWorkouts && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveSwapWorkout(wo);
                                  }}
                                  title="Déplacer / Combiner"
                                  className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center text-[#64748B] hover:text-[#F8FAFC] hover:bg-[#192232] opacity-0 group-hover:opacity-100 transition"
                                >
                                  <ArrowLeftRight className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {onDeleteWorkout && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteWorkout(wo.id);
                                  }}
                                  title="Supprimer cette séance"
                                  className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center text-[#64748B] hover:text-rose-400 hover:bg-[#192232] opacity-0 group-hover:opacity-100 transition"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Status Toggle Button (>= 44x44px touch target) */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleWorkoutStatus(wo.id, wo.status);
                                }}
                                aria-label={isDone ? 'Marquer comme planifié' : 'Marquer comme fait'}
                                className={`w-11 h-11 rounded-xl flex items-center justify-center transition active:scale-90 ${
                                  isDone
                                    ? 'text-[#10B981] bg-[#10B981]/12'
                                    : 'text-[#64748B] hover:text-[#F8FAFC] hover:bg-[#192232]'
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-5 h-5" />
                                ) : (
                                  <Circle className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* Subtle + Add doublé button on days that already have workouts */}
                    {!isRestDay && onAddWorkoutToDay && (
                      <div className="flex items-center space-x-3 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickAddSportFilter(
                              activeDayWorkouts.some((w) => w.sport === 'strength') ? 'run' : 'strength'
                            );
                            setQuickAddDay(dayNum);
                          }}
                          className="text-[11px] font-semibold text-[#64748B] hover:text-[#FF7A1A] flex items-center space-x-1 py-1 transition"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Doublé</span>
                        </button>

                        {onSwapWorkouts && activeDayWorkouts.length === 1 && (
                          <button
                            type="button"
                            onClick={() => setActiveSwapWorkout(activeDayWorkouts[0])}
                            className="sm:hidden text-[11px] font-semibold text-[#64748B] hover:text-[#F8FAFC] flex items-center space-x-1 py-1 transition"
                          >
                            <ArrowLeftRight className="w-3 h-3" />
                            <span>Déplacer</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 2 (OPTIONAL DESKTOP): 7-COLUMN GRID VIEW                         */}
      {/* ===================================================================== */}
      {viewLayout === 'grid_7col' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {DAY_NAMES.map((dayName, index) => {
            const dayNum = index + 1;
            const dayWorkouts = currentWeek.workouts.filter((w) => w.dayOfWeek === dayNum);
            const activeDayWorkouts = dayWorkouts.filter((w) => w.sport !== 'rest');
            const dayDate = dayWorkouts[0]?.date || '';
            const isToday = dayDate === todayIso;
            const dayNumberLabel = getDayNumberStr(dayDate, index);

            return (
              <div
                key={dayNum}
                className={`tt-card p-3 flex flex-col space-y-2.5 ${
                  isToday ? 'ring-1 ring-[#F97316] border-[#F97316]/60' : ''
                }`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#222D3E]">
                  <div className="flex items-center space-x-1.5">
                    <span
                      className={`text-xs font-extrabold ${
                        isToday ? 'text-[#FF7A1A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {DAY_SHORT[index]}
                    </span>
                    <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
                      {dayNumberLabel}
                    </span>
                  </div>
                  {onAddWorkoutToDay && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickAddSportFilter('strength');
                        setQuickAddDay(dayNum);
                      }}
                      title={`Ajouter à ${dayName}`}
                      className="w-7 h-7 rounded-lg text-[#94A3B8] hover:text-[#FF7A1A] hover:bg-[#192232] flex items-center justify-center transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  {activeDayWorkouts.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickAddSportFilter('strength');
                        setQuickAddDay(dayNum);
                      }}
                      className="w-full min-h-[100px] rounded-xl border border-dashed border-[#222D3E] hover:border-[#F97316]/40 flex flex-col items-center justify-center text-[#64748B] hover:text-[#94A3B8] transition"
                    >
                      <Moon className="w-4 h-4 mb-1" />
                      <span className="text-[11px]">Repos</span>
                    </button>
                  ) : (
                    activeDayWorkouts.map((wo) => {
                      const meta = getSportMeta(wo.sport);
                      const isDone = wo.status === 'completed';
                      const IconComp = meta.Icon;

                      return (
                        <div
                          key={wo.id}
                          onClick={() => onSelectWorkout(wo)}
                          className="p-2.5 rounded-xl bg-[#0E1420] border border-[#222D3E] hover:border-[#30405A] cursor-pointer space-y-2 transition"
                        >
                          <div className="flex items-center justify-between">
                            <span className={`inline-flex items-center space-x-1 text-[10px] font-bold ${meta.textClass}`}>
                              <IconComp className="w-3.5 h-3.5" />
                              <span>{meta.label}</span>
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWorkoutStatus(wo.id, wo.status);
                              }}
                              className={isDone ? 'text-[#10B981]' : 'text-[#64748B]'}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                          <h4 className="text-xs font-bold text-[#F8FAFC] line-clamp-2 leading-snug">
                            {wo.title}
                          </h4>
                          <div className="flex items-center justify-between text-[10px] font-mono text-[#94A3B8] tabular-nums">
                            <span>{wo.durationMinutes}m</span>
                            <span className={meta.textClass}>{wo.targetZone}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* QUICK ADD WORKOUT BOTTOM SHEET (MOBILE) / MODAL (PC)                  */}
      {/* ===================================================================== */}
      {quickAddDay !== null && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setQuickAddDay(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-[#131A26] border-t sm:border border-[#222D3E] rounded-t-[24px] sm:rounded-[20px] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4 animate-sheet-up max-h-[85vh] flex flex-col"
          >
            <div className="w-10 h-1 bg-[#222D3E] rounded-full mx-auto sm:hidden" />

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#F8FAFC]">
                  Ajouter — {DAY_NAMES[quickAddDay - 1]}
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Choisissez une séance du catalogue (compatible doublé)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickAddDay(null)}
                className="w-10 h-10 rounded-xl bg-[#0E1420] border border-[#222D3E] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sport Selector Pills */}
            <div className="grid grid-cols-5 gap-1.5">
              {(
                [
                  { id: 'strength', label: 'Muscu' },
                  { id: 'run', label: 'Course' },
                  { id: 'bike', label: 'Vélo' },
                  { id: 'swim', label: 'Nage' },
                  { id: 'brick', label: 'Brique' },
                ] as { id: SportType; label: string }[]
              ).map((sp) => {
                const m = getSportMeta(sp.id);
                const IconComp = m.Icon;
                const active = quickAddSportFilter === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setQuickAddSportFilter(sp.id)}
                    className={`min-h-[52px] py-2 px-1 rounded-2xl text-[11px] font-bold border flex flex-col items-center justify-center gap-1 transition ${
                      active
                        ? 'bg-[#F97316]/15 text-[#FF7A1A] border-[#F97316]/50'
                        : 'bg-[#0E1420] text-[#94A3B8] border-[#222D3E] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <IconComp className={`w-4 h-4 ${active ? 'text-[#FF7A1A]' : m.textClass}`} />
                    <span>{sp.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Template List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {WORKOUT_CATALOG.filter((t) => t.sport === quickAddSportFilter).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    if (onAddWorkoutToDay) {
                      onAddWorkoutToDay(quickAddDay, tpl);
                      setQuickAddDay(null);
                    }
                  }}
                  className="w-full min-h-[56px] p-3.5 rounded-2xl bg-[#0E1420] hover:bg-[#172030] border border-[#222D3E] hover:border-[#F97316]/40 text-left transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#F8FAFC] truncate">{tpl.title}</div>
                    <div className="text-xs text-[#94A3B8] truncate mt-0.5">{tpl.shortSummary}</div>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <span className="text-xs font-bold text-[#FF7A1A] block">
                      {tpl.durationMinutes} min
                    </span>
                    <span className="text-[10px] text-[#94A3B8]">{tpl.targetZone}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MOVE / SWAP / COMBINE BOTTOM SHEET (MOBILE) / MODAL (PC)              */}
      {/* ===================================================================== */}
      {activeSwapWorkout && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setActiveSwapWorkout(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-[#131A26] border-t sm:border border-[#222D3E] rounded-t-[24px] sm:rounded-[20px] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4 animate-sheet-up"
          >
            <div className="w-10 h-1 bg-[#222D3E] rounded-full mx-auto sm:hidden" />

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ArrowLeftRight className="w-4 h-4 text-[#F97316]" />
                <h3 className="text-sm font-bold text-[#F8FAFC]">Déplacer ou permuter</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSwapWorkout(null)}
                className="w-10 h-10 rounded-xl bg-[#0E1420] border border-[#222D3E] flex items-center justify-center text-[#94A3B8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-[#0E1420] border border-[#222D3E]">
              <div className="text-sm font-bold text-[#F8FAFC] truncate">
                {activeSwapWorkout.title}
              </div>
              <div className="text-xs text-[#94A3B8] mt-0.5">
                Actuellement : {DAY_NAMES[activeSwapWorkout.dayOfWeek - 1]}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#06B6D4] block">
                Combiner sur un autre jour (Doublé)
              </label>
              <div className="grid grid-cols-7 gap-1.5">
                {DAY_SHORT.map((shortLabel, idx) => {
                  const targetDayNum = idx + 1;
                  const isCurrent = activeSwapWorkout.dayOfWeek === targetDayNum;
                  return (
                    <button
                      key={`move-${targetDayNum}`}
                      type="button"
                      disabled={isCurrent}
                      onClick={() => {
                        if (onSwapWorkouts) {
                          onSwapWorkouts(activeSwapWorkout.id, targetDayNum, 'move');
                          setActiveSwapWorkout(null);
                        }
                      }}
                      className={`min-h-[44px] rounded-xl text-[11px] font-bold border transition ${
                        isCurrent
                          ? 'bg-[#0E1420] text-[#475569] border-[#1E293B] opacity-40 cursor-not-allowed'
                          : 'bg-[#06B6D4]/12 hover:bg-[#06B6D4] text-[#06B6D4] hover:text-[#0B0F17] border-[#06B6D4]/30'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#222D3E]">
              <label className="text-xs font-semibold text-[#F97316] block">
                Permuter (échanger) avec un autre jour
              </label>
              <div className="grid grid-cols-7 gap-1.5">
                {DAY_SHORT.map((shortLabel, idx) => {
                  const targetDayNum = idx + 1;
                  const isCurrent = activeSwapWorkout.dayOfWeek === targetDayNum;
                  return (
                    <button
                      key={`swap-${targetDayNum}`}
                      type="button"
                      disabled={isCurrent}
                      onClick={() => {
                        if (onSwapWorkouts) {
                          onSwapWorkouts(activeSwapWorkout.id, targetDayNum, 'swap');
                          setActiveSwapWorkout(null);
                        }
                      }}
                      className={`min-h-[44px] rounded-xl text-[11px] font-bold border transition ${
                        isCurrent
                          ? 'bg-[#0E1420] text-[#475569] border-[#1E293B] opacity-40 cursor-not-allowed'
                          : 'bg-[#F97316]/12 hover:bg-[#F97316] text-[#FF7A1A] hover:text-[#0B0F17] border-[#F97316]/30'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
