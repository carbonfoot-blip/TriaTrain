import React, { useState, useMemo } from 'react';
import {
  Brain,
  History,
  Layers,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Sparkles,
  CheckCircle2,
  Plus,
  Watch,
  Target,
} from 'lucide-react';
import { AthleteProfile, SportType, TrainingPlan, Workout } from '../types/triathlon';
import { WorkoutTemplate } from '../data/workoutCatalog';
import {
  analyzeTrainingProgress,
  getSuggestedTemplateById,
  resolveDefaultAnalysisWeekIndex,
} from '../utils/trainingAnalyzer';
import { PlanOverview } from './PlanOverview';
import { getSportMeta } from './WeekCalendar';

interface BilanViewProps {
  plan: TrainingPlan;
  profile: AthleteProfile;
  currentWeekIndex: number;
  onSelectWeek: (weekIndex: number) => void;
  onSelectWorkout: (workout: Workout) => void;
  onAddSuggestedWorkoutToCurrentWeek: (dayOfWeek: number, template: WorkoutTemplate) => void;
}

const DAY_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function formatHoursMin(mins: number): string {
  if (mins <= 0) return '0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  return `${h}h${m < 10 ? '0' : ''}${m}`;
}

export const BilanView: React.FC<BilanViewProps> = ({
  plan,
  profile,
  currentWeekIndex,
  onSelectWeek,
  onSelectWorkout,
  onAddSuggestedWorkoutToCurrentWeek,
}) => {
  const [subTab, setSubTab] = useState<'coach' | 'history' | 'plan'>('coach');
  const [selectedWeekIdx, setSelectedWeekIdx] = useState<number>(() =>
    resolveDefaultAnalysisWeekIndex(plan, currentWeekIndex)
  );
  const [historySportFilter, setHistorySportFilter] = useState<'all' | SportType>('all');
  const [addedRecIds, setAddedRecIds] = useState<Record<string, boolean>>({});

  const report = useMemo(
    () => analyzeTrainingProgress(plan, profile, selectedWeekIdx),
    [plan, profile, selectedWeekIdx]
  );

  // All completed or Garmin-synced workouts across the plan (newest first)
  const completedHistory = useMemo(() => {
    const items: Workout[] = [];
    plan.weeks.forEach((w) => {
      w.workouts.forEach((wo) => {
        if (wo.sport !== 'rest' && (wo.status === 'completed' || Boolean(wo.garminActivity))) {
          items.push(wo);
        }
      });
    });
    return items
      .filter((wo) => historySportFilter === 'all' || wo.sport === historySportFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [plan, historySportFilter]);

  const handleApplySuggestion = (recId: string, templateId?: string, dayOfWeek = 3) => {
    if (!templateId) return;
    const tpl = getSuggestedTemplateById(templateId);
    if (!tpl) return;
    onAddSuggestedWorkoutToCurrentWeek(dayOfWeek, tpl);
    setAddedRecIds((prev) => ({ ...prev, [recId]: true }));
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Desktop Header */}
      <div className="hidden lg:flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC]">
            Bilan & Suivi
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Analyse coach, historique des séances et vue globale du plan
          </p>
        </div>
      </div>

      {/* Segmented Control (3 clean sub-tabs) */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#131A26] border border-[#222D3E]">
        {[
          { id: 'coach', label: 'Bilan Coach', Icon: Brain },
          { id: 'history', label: 'Historique', Icon: History },
          { id: 'plan', label: `Plan (${plan.totalWeeks}s)`, Icon: Layers },
        ].map(({ id, label, Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id as 'coach' | 'history' | 'plan')}
              className={`min-h-[44px] flex items-center justify-center space-x-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                active
                  ? 'bg-[#F97316] text-[#0B0F17] shadow-sm'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* SUB-TAB 1: BILAN COACH                                              */}
      {/* =================================================================== */}
      {subTab === 'coach' && (
        <div className="space-y-4">
          {/* Week Switcher */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedWeekIdx(Math.max(0, selectedWeekIdx - 1))}
              disabled={selectedWeekIdx === 0}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#131A26] border border-[#222D3E] text-xs font-semibold text-[#F8FAFC] disabled:opacity-35 flex items-center space-x-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sem. préc.</span>
            </button>

            <span className="text-xs font-mono font-bold text-[#F8FAFC] tabular-nums">
              Semaine {report.analyzedWeekNumber} / {plan.totalWeeks}
            </span>

            <button
              type="button"
              onClick={() =>
                setSelectedWeekIdx(Math.min(plan.totalWeeks - 1, selectedWeekIdx + 1))
              }
              disabled={selectedWeekIdx === plan.totalWeeks - 1}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#131A26] border border-[#222D3E] text-xs font-semibold text-[#F8FAFC] disabled:opacity-35 flex items-center space-x-1"
            >
              <span>Sem. suiv.</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Hero Coach Card */}
          <div className="tt-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F97316]/15 border border-[#F97316]/30 flex items-center justify-center shrink-0">
                  {report.mood === 'celebration' ? (
                    <Trophy className="w-5 h-5 text-[#F97316]" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-[#F97316]" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#F8FAFC]">{report.headline}</h2>
                  <p className="text-xs text-[#FF7A1A] font-semibold mt-0.5">{report.subHeadline}</p>
                </div>
              </div>

              <span className="self-start sm:self-center text-xs font-bold px-3 py-1.5 rounded-full bg-[#0E1420] border border-[#222D3E] text-[#F8FAFC]">
                {report.objectivePositioning.statusBadge}
              </span>
            </div>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="tt-surface-inner p-3 text-center tabular-nums">
                <div className="text-[11px] text-[#94A3B8]">Readiness</div>
                <div className="text-xl font-black text-[#FF7A1A] mt-0.5">
                  {report.objectivePositioning.readinessScore}
                  <span className="text-xs text-[#94A3B8] font-normal">/100</span>
                </div>
              </div>

              <div className="tt-surface-inner p-3 text-center tabular-nums">
                <div className="text-[11px] text-[#94A3B8]">Assiduité</div>
                <div className="text-xl font-black text-[#10B981] mt-0.5">
                  {report.adherencePct}%
                </div>
              </div>

              <div className="tt-surface-inner p-3 text-center tabular-nums">
                <div className="text-[11px] text-[#94A3B8]">Volume</div>
                <div className="text-xl font-black text-[#F8FAFC] mt-0.5">
                  {formatHoursMin(report.completedDurationMinutes)}
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
              {report.encouragementParagraph}
            </p>
          </div>

          {/* 2-Column Grid on PC: Sport Breakdown + Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Sport Breakdown Card */}
            <div className="tt-card p-5 space-y-3.5">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-[#F97316]" />
                <h3 className="text-sm font-bold text-[#F8FAFC]">Répartition par discipline</h3>
              </div>

              <div className="space-y-2.5">
                {report.sportSummaries.map((sp) => {
                  const meta = getSportMeta(sp.sport);
                  const pct =
                    sp.plannedMinutes > 0
                      ? Math.min(100, Math.round((sp.completedMinutes / sp.plannedMinutes) * 100))
                      : sp.completedMinutes > 0
                        ? 100
                        : 0;
                  const IconComp = meta.Icon;

                  return (
                    <div key={sp.sport} className="tt-surface-inner p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="flex items-center space-x-2 font-bold text-[#F8FAFC]">
                          <IconComp className={`w-4 h-4 ${meta.textClass}`} />
                          <span>{sp.label}</span>
                        </span>
                        <span className="font-mono text-[#94A3B8]">
                          <strong className="text-[#F8FAFC]">{formatHoursMin(sp.completedMinutes)}</strong> /{' '}
                          {formatHoursMin(sp.plannedMinutes)} ({sp.completedSessions}/{sp.plannedSessions})
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#1B2434] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Coach Recommendations Card */}
            <div className="tt-card p-5 space-y-3.5">
              <div className="flex items-center space-x-2">
                <Brain className="w-4 h-4 text-[#F97316]" />
                <h3 className="text-sm font-bold text-[#F8FAFC]">Actions recommandées</h3>
              </div>

              <div className="space-y-2.5">
                {report.recommendations.map((rec) => {
                  const isAdded = Boolean(addedRecIds[rec.id]);
                  return (
                    <div key={rec.id} className="tt-surface-inner p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF7A1A]">
                            {rec.categoryLabel}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-[#F8FAFC] mt-0.5">
                            {rec.title}
                          </h4>
                        </div>
                      </div>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">{rec.detail}</p>
                      {rec.suggestedTemplateId && (
                        <button
                          type="button"
                          disabled={isAdded}
                          onClick={() =>
                            handleApplySuggestion(
                              rec.id,
                              rec.suggestedTemplateId,
                              rec.suggestedDayOfWeek || 3
                            )
                          }
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition ${
                            isAdded
                              ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                              : 'bg-[#F97316] hover:bg-[#FF7A1A] text-[#0B0F17]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Ajoutée à la semaine</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>
                                Ajouter ({DAY_SHORT[(rec.suggestedDayOfWeek || 3) - 1]})
                              </span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: HISTORIQUE DES SÉANCES                                   */}
      {/* =================================================================== */}
      {subTab === 'history' && (
        <div className="space-y-4">
          {/* Discipline Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'all', label: 'Toutes' },
                { id: 'swim', label: 'Nage' },
                { id: 'bike', label: 'Vélo' },
                { id: 'run', label: 'Course' },
                { id: 'strength', label: 'Muscu' },
                { id: 'brick', label: 'Brique' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setHistorySportFilter(f.id)}
                className={`min-h-[40px] shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                  historySportFilter === f.id
                    ? 'bg-[#F97316]/15 text-[#FF7A1A] border-[#F97316]/40'
                    : 'bg-[#131A26] text-[#94A3B8] border-[#222D3E] hover:text-[#F8FAFC]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {completedHistory.length === 0 ? (
            <div className="tt-card p-8 text-center space-y-2">
              <p className="text-sm font-bold text-[#F8FAFC]">Aucune séance validée pour le moment</p>
              <p className="text-xs text-[#94A3B8]">
                Validez vos séances depuis Home ou importez vos activités depuis le bouton Montre.
              </p>
            </div>
          ) : (
            <div className="tt-card divide-y divide-[#222D3E]/70 overflow-hidden">
              {completedHistory.map((wo) => {
                const meta = getSportMeta(wo.sport);
                const IconComp = meta.Icon;
                const duration = wo.completedDurationMinutes ?? wo.durationMinutes;

                return (
                  <button
                    key={wo.id}
                    type="button"
                    onClick={() => onSelectWorkout(wo)}
                    className="w-full min-h-[64px] px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#172030]/60 transition text-left"
                  >
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.bgSoft}`}
                      >
                        <IconComp className={`w-5 h-5 ${meta.textClass}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-[#F8FAFC] truncate">{wo.title}</div>
                        <div className="flex items-center space-x-2 text-[11px] text-[#94A3B8] font-mono mt-0.5 tabular-nums">
                          <span>{wo.date}</span>
                          <span>•</span>
                          <span>S{wo.weekNumber}</span>
                          {wo.garminActivity && (
                            <span className="inline-flex items-center space-x-0.5 text-[#10B981]">
                              <Watch className="w-3 h-3" />
                              <span>{wo.garminActivity.avgPaceOrSpeedFormatted}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-sm font-bold font-mono text-[#F8FAFC]">
                        {duration} min
                      </div>
                      {wo.completedRpe && (
                        <div className="text-[10px] font-mono text-[#94A3B8]">
                          RPE {wo.completedRpe}/10
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 3: PLAN GLOBAL                                              */}
      {/* =================================================================== */}
      {subTab === 'plan' && (
        <PlanOverview
          plan={plan}
          currentWeekIndex={currentWeekIndex}
          onSelectWeek={onSelectWeek}
        />
      )}
    </div>
  );
};
