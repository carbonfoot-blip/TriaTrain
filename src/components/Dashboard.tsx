import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  SlidersHorizontal,
  X,
  Check,
  ChevronDown,
  ChevronUp,
  Waves,
  Bike,
  Footprints,
  Dumbbell,
  Flame,
  Gauge,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { AthleteProfile, TrainingPlan, Workout, WorkoutStatus } from '../types/triathlon';
import { WorkoutTemplate } from '../data/workoutCatalog';
import { WeekCalendar } from './WeekCalendar';
import { getMondayOfWeek, getStartDatePresets } from '../utils/planGenerator';
import { analyzeTrainingProgress } from '../utils/trainingAnalyzer';

interface DashboardProps {
  plan: TrainingPlan;
  profile: AthleteProfile;
  currentWeekIndex: number;
  setCurrentWeekIndex: (index: number) => void;
  onSelectWorkout: (workout: Workout) => void;
  onToggleWorkoutStatus: (workoutId: string, currentStatus: WorkoutStatus) => void;
  onOpenOnboarding: () => void;
  onOpenWeeklySchedule?: () => void;
  onOpenGarminSync?: () => void;
  onOpenCoachAnalysis?: () => void;
  onSwapWorkouts?: (workoutId: string, targetDay: number, mode: 'swap' | 'move') => void;
  onAddWorkoutToDay?: (dayOfWeek: number, template?: WorkoutTemplate) => void;
  onDeleteWorkout?: (workoutId: string) => void;
  onShiftPlanStartDate?: (newStartDateStr: string) => void;
}

function formatDurationCompact(minutes: number): string {
  if (minutes <= 0) return '0h';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h${m < 10 ? '0' : ''}${m}`;
}

export const Dashboard: React.FC<DashboardProps> = ({
  plan,
  profile,
  currentWeekIndex,
  setCurrentWeekIndex,
  onSelectWorkout,
  onToggleWorkoutStatus,
  onOpenWeeklySchedule,
  onOpenCoachAnalysis,
  onSwapWorkouts,
  onAddWorkoutToDay,
  onDeleteWorkout,
  onShiftPlanStartDate,
}) => {
  const currentWeek = plan.weeks[currentWeekIndex] || plan.weeks[0];
  const planWeek1Start =
    plan.weeks[0]?.startDate || profile.raceObjective.startDate || getMondayOfWeek();

  const [showObjectiveDetails, setShowObjectiveDetails] = useState<boolean>(false);
  const [tempStartDate, setTempStartDate] = useState<string>(planWeek1Start);
  const [shiftSuccessMsg, setShiftSuccessMsg] = useState<string | null>(null);

  // Days remaining to race
  const daysToRace = useMemo(() => {
    if (!profile.raceObjective.raceDate) return null;
    const today = new Date();
    const race = new Date(`${profile.raceObjective.raceDate}T12:00:00`);
    const diffTime = race.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }, [profile.raceObjective.raceDate]);

  // Readiness & Coach summary for current week
  const coachReport = useMemo(
    () => analyzeTrainingProgress(plan, profile, currentWeekIndex),
    [plan, profile, currentWeekIndex]
  );

  // Compute completed vs planned minutes per discipline for the 4 KPI cards
  const disciplineKpis = useMemo(() => {
    const done = { swim: 0, bike: 0, run: 0, strength: 0 };
    currentWeek.workouts.forEach((wo) => {
      if (wo.sport === 'rest' || wo.status !== 'completed') return;
      const mins = wo.completedDurationMinutes ?? wo.durationMinutes;
      if (wo.sport === 'swim') done.swim += mins;
      else if (wo.sport === 'bike') done.bike += mins;
      else if (wo.sport === 'run') done.run += mins;
      else if (wo.sport === 'brick') {
        done.bike += Math.round(mins * 0.75);
        done.run += Math.round(mins * 0.25);
      } else if (wo.sport === 'strength') done.strength += mins;
    });

    const target = currentWeek.sportBreakdown;
    return [
      {
        id: 'swim',
        label: 'Nage',
        doneMin: done.swim,
        targetMin: target.swimMinutes,
        color: '#06B6D4',
        textClass: 'text-[#06B6D4]',
        bgSoft: 'bg-[#06B6D4]/12',
        barClass: 'bg-[#06B6D4]',
        Icon: Waves,
      },
      {
        id: 'bike',
        label: 'Vélo',
        doneMin: done.bike,
        targetMin: target.bikeMinutes,
        color: '#F97316',
        textClass: 'text-[#F97316]',
        bgSoft: 'bg-[#F97316]/12',
        barClass: 'bg-[#F97316]',
        Icon: Bike,
      },
      {
        id: 'run',
        label: 'Course',
        doneMin: done.run,
        targetMin: target.runMinutes,
        color: '#10B981',
        textClass: 'text-[#10B981]',
        bgSoft: 'bg-[#10B981]/12',
        barClass: 'bg-[#10B981]',
        Icon: Footprints,
      },
      {
        id: 'strength',
        label: 'Muscu',
        doneMin: done.strength,
        targetMin: target.strengthMinutes,
        color: '#8B5CF6',
        textClass: 'text-[#8B5CF6]',
        bgSoft: 'bg-[#8B5CF6]/12',
        barClass: 'bg-[#8B5CF6]',
        Icon: Dumbbell,
      },
    ];
  }, [currentWeek]);

  const activeWorkouts = currentWeek.workouts.filter((w) => w.sport !== 'rest');
  const completedCount = activeWorkouts.filter((w) => w.status === 'completed').length;
  const totalDoneMinutes = activeWorkouts
    .filter((w) => w.status === 'completed')
    .reduce((acc, w) => acc + (w.completedDurationMinutes ?? w.durationMinutes), 0);

  const handleApplyStartDate = (chosenDate: string) => {
    if (!onShiftPlanStartDate) return;
    const aligned = getMondayOfWeek(chosenDate);
    setTempStartDate(aligned);
    onShiftPlanStartDate(aligned);
    setShiftSuccessMsg(`Semaine 1 calée au Lundi ${aligned}`);
    setTimeout(() => setShiftSuccessMsg(null), 2000);
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* =================================================================== */}
      {/* DESKTOP MINIMALIST HEADER                                           */}
      {/* =================================================================== */}
      <div className="hidden lg:flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC]">
            Tableau de bord
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            {profile.raceObjective.raceName || 'Objectif Triathlon'} • Semaine {currentWeek.weekNumber} sur {plan.totalWeeks}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {onOpenWeeklySchedule && (
            <button
              type="button"
              onClick={onOpenWeeklySchedule}
              className="min-h-[44px] flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-[#131A26] hover:bg-[#192232] border border-[#222D3E] text-xs font-semibold text-[#F8FAFC] transition"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#F97316]" />
              <span>Semaine type</span>
            </button>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* HERO CARD — SOMMAIRE DE LA SEMAINE                                  */}
      {/* =================================================================== */}
      <section className="tt-card p-4 sm:p-6 space-y-4">
        {/* Top Row: Semaine X (Left) + Countdown J-XXX (Right) */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#F8FAFC] tabular-nums">
                Semaine {currentWeek.weekNumber}
              </h2>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F97316]/15 text-[#FF7A1A] border border-[#F97316]/30">
                {currentWeek.phaseTitle}
              </span>
              {currentWeek.isRestWeek && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#06B6D4]/15 text-[#06B6D4] border border-[#06B6D4]/30">
                  Récup
                </span>
              )}
            </div>
            <p className="text-xs text-[#94A3B8] font-mono mt-1 tabular-nums">
              {currentWeek.startDate} → {currentWeek.endDate}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setTempStartDate(planWeek1Start);
              setShowObjectiveDetails(!showObjectiveDetails);
            }}
            className="min-h-[44px] shrink-0 flex items-center space-x-2 px-3.5 py-2 rounded-2xl bg-[#0E1420] hover:bg-[#172030] border border-[#222D3E] transition"
            title="Détails de l'objectif & date de début S1"
          >
            <div className="text-right">
              <div className="text-base sm:text-lg font-black font-mono text-[#FF7A1A] leading-none tabular-nums">
                {daysToRace !== null ? `J-${daysToRace}` : `S${currentWeek.weekNumber}/${plan.totalWeeks}`}
              </div>
              <div className="text-[10px] text-[#94A3B8] truncate max-w-[110px] mt-0.5">
                {profile.raceObjective.raceName || 'Objectif'}
              </div>
            </div>
            {showObjectiveDetails ? (
              <ChevronUp className="w-4 h-4 text-[#94A3B8]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
            )}
          </button>
        </div>

        {/* 4 Mini KPI Cards: 2x2 on Mobile, 4x1 on Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {disciplineKpis.map(({ id, label, doneMin, targetMin, textClass, bgSoft, barClass, Icon }) => {
            const pct = targetMin > 0 ? Math.min(100, Math.round((doneMin / targetMin) * 100)) : doneMin > 0 ? 100 : 0;
            return (
              <div
                key={id}
                className="tt-surface-inner p-3.5 flex flex-col justify-between space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#94A3B8]">{label}</span>
                  <div className={`w-7 h-7 rounded-lg ${bgSoft} flex items-center justify-center`}>
                    <Icon className={`w-4 h-4 ${textClass}`} />
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-1 tabular-nums">
                  <span className="text-lg font-extrabold text-[#F8FAFC]">
                    {formatDurationCompact(doneMin)}
                  </span>
                  <span className="text-xs font-mono text-[#94A3B8]">
                    / {formatDurationCompact(targetMin)}
                  </span>
                </div>

                <div className="w-full h-1.5 bg-[#1B2434] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact Telemetry Strip: Volume / Séances / Distance / Readiness */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
          <div className="shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl bg-[#0E1420] border border-[#1E293B] text-xs tabular-nums">
            <Flame className="w-3.5 h-3.5 text-[#F97316]" />
            <span className="text-[#94A3B8]">Volume</span>
            <span className="font-bold text-[#F8FAFC] font-mono">
              {formatDurationCompact(totalDoneMinutes)} / {formatDurationCompact(currentWeek.totalDurationMinutes)}
            </span>
          </div>

          <div className="shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl bg-[#0E1420] border border-[#1E293B] text-xs tabular-nums">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
            <span className="text-[#94A3B8]">Séances</span>
            <span className="font-bold text-[#10B981] font-mono">
              {completedCount}/{activeWorkouts.length}
            </span>
          </div>

          <div className="shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl bg-[#0E1420] border border-[#1E293B] text-xs tabular-nums">
            <MapPin className="w-3.5 h-3.5 text-[#06B6D4]" />
            <span className="font-bold text-[#F8FAFC] font-mono">{currentWeek.totalDistanceKm} km</span>
          </div>

          <button
            type="button"
            onClick={onOpenCoachAnalysis}
            className="shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl bg-[#0E1420] hover:bg-[#172030] border border-[#222D3E] text-xs tabular-nums transition"
          >
            <Gauge className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span className="text-[#94A3B8]">Readiness</span>
            <span className="font-bold text-[#F8FAFC] font-mono">
              {coachReport.objectivePositioning.readinessScore}/100
            </span>
          </button>
        </div>

        {/* Concise Focus Line (max 2 lines) */}
        <p className="text-xs sm:text-[13px] text-[#94A3B8] line-clamp-2 leading-relaxed border-t border-[#222D3E]/80 pt-3">
          <span className="text-[#F8FAFC] font-semibold">Focus : </span>
          {currentWeek.phaseDescription}
        </p>

        {/* Progressive Disclosure Drawer: Objective Details & Shift Week 1 */}
        {showObjectiveDetails && (
          <div className="pt-3 border-t border-[#222D3E] space-y-3 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
              <span>
                Objectif : <strong className="text-[#F8FAFC]">{profile.raceObjective.raceName}</strong> (
                {profile.raceObjective.distance.toUpperCase()})
              </span>
              <span className="font-mono">
                Course : {profile.raceObjective.raceDate || 'À définir'} • Début S1 : {planWeek1Start}
              </span>
            </div>

            {onShiftPlanStartDate && (
              <div className="p-3.5 rounded-2xl bg-[#0E1420] border border-[#222D3E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#F97316] shrink-0" />
                  <span className="text-xs font-semibold text-[#F8FAFC]">Décaler S1 :</span>
                  <div className="flex flex-wrap gap-1.5">
                    {getStartDatePresets().map((preset) => {
                      const isCurrent = planWeek1Start === preset.date;
                      return (
                        <button
                          key={preset.date}
                          type="button"
                          onClick={() => handleApplyStartDate(preset.date)}
                          className={`min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-semibold transition border ${
                            isCurrent
                              ? 'bg-[#F97316] text-[#0B0F17] border-[#F97316]'
                              : 'bg-[#131A26] text-[#94A3B8] border-[#222D3E] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="date"
                    value={tempStartDate}
                    onChange={(e) => setTempStartDate(e.target.value)}
                    className="min-h-[36px] px-2.5 py-1 bg-[#131A26] border border-[#222D3E] rounded-xl text-[#F8FAFC] text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyStartDate(tempStartDate)}
                    className="min-h-[36px] flex items-center space-x-1 px-3 py-1 bg-[#F97316] hover:bg-[#FF7A1A] text-[#0B0F17] text-xs font-bold rounded-xl transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Caler</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowObjectiveDetails(false)}
                    className="w-9 h-9 rounded-xl bg-[#131A26] border border-[#222D3E] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC]"
                    aria-label="Fermer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {shiftSuccessMsg && (
              <div className="text-xs font-semibold text-[#10B981] flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span>{shiftSuccessMsg}</span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* PROGRAMME / CHRONOLOGIE DE LA SEMAINE                               */}
      {/* =================================================================== */}
      <section className="space-y-3">
        {/* Compact Week Navigation Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCurrentWeekIndex(Math.max(0, currentWeekIndex - 1))}
            disabled={currentWeekIndex === 0}
            className="min-h-[44px] flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#131A26] hover:bg-[#192232] border border-[#222D3E] text-xs font-semibold text-[#F8FAFC] disabled:opacity-35 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Précédent</span>
          </button>

          <select
            aria-label="Sélectionner une semaine"
            value={currentWeekIndex}
            onChange={(e) => setCurrentWeekIndex(parseInt(e.target.value, 10))}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#131A26] border border-[#222D3E] text-xs font-bold text-[#F8FAFC] font-mono focus:outline-none focus:border-[#F97316] cursor-pointer tabular-nums"
          >
            {plan.weeks.map((w, idx) => (
              <option key={w.weekNumber} value={idx} className="bg-[#131A26] text-[#F8FAFC]">
                Sem. {w.weekNumber}/{plan.totalWeeks} · {w.startDate}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              setCurrentWeekIndex(Math.min(plan.totalWeeks - 1, currentWeekIndex + 1))
            }
            disabled={currentWeekIndex === plan.totalWeeks - 1}
            className="min-h-[44px] flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#131A26] hover:bg-[#192232] border border-[#222D3E] text-xs font-semibold text-[#F8FAFC] disabled:opacity-35 disabled:cursor-not-allowed transition"
          >
            <span>Suivant</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <WeekCalendar
          currentWeek={currentWeek}
          onSelectWorkout={onSelectWorkout}
          onToggleWorkoutStatus={onToggleWorkoutStatus}
          onSwapWorkouts={onSwapWorkouts}
          onAddWorkoutToDay={onAddWorkoutToDay}
          onDeleteWorkout={onDeleteWorkout}
        />
      </section>
    </div>
  );
};
