import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Compass,
  ShieldCheck,
  Clock,
  MapPin,
  CheckCircle2,
  Waves,
  Bike,
  Footprints,
  Dumbbell,
} from 'lucide-react';
import { AthleteProfile, TrainingPlan } from '../types/triathlon';
import { ZonesCenter } from './ZonesCenter';
import { BeginnerToolkit } from './BeginnerToolkit';

interface StatsViewProps {
  plan: TrainingPlan;
  profile: AthleteProfile;
  currentWeekIndex: number;
  onSelectWeek: (weekIndex: number) => void;
}

function formatHours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h${m < 10 ? '0' : ''}${m}`;
}

export const StatsView: React.FC<StatsViewProps> = ({
  plan,
  profile,
  currentWeekIndex,
  onSelectWeek,
}) => {
  const [subTab, setSubTab] = useState<'trends' | 'zones' | 'guides'>('trends');

  const stats = useMemo(() => {
    let totalPlannedMin = 0;
    let totalDoneMin = 0;
    let totalPlannedSessions = 0;
    let totalDoneSessions = 0;
    let totalDoneKm = 0;

    const doneBySport = { swim: 0, bike: 0, run: 0, strength: 0 };
    const plannedBySport = { swim: 0, bike: 0, run: 0, strength: 0 };

    const weeklySeries = plan.weeks.map((w, idx) => {
      let weekDoneMin = 0;
      w.workouts.forEach((wo) => {
        if (wo.sport === 'rest') return;
        totalPlannedSessions += 1;
        if (wo.status === 'completed') {
          totalDoneSessions += 1;
          const mins = wo.completedDurationMinutes ?? wo.durationMinutes;
          const distKm = (wo.completedDistanceMeters ?? wo.distanceMeters) / 1000;
          weekDoneMin += mins;
          totalDoneMin += mins;
          totalDoneKm += distKm;
          if (wo.sport === 'swim') doneBySport.swim += mins;
          else if (wo.sport === 'bike') doneBySport.bike += mins;
          else if (wo.sport === 'run') doneBySport.run += mins;
          else if (wo.sport === 'brick') {
            doneBySport.bike += Math.round(mins * 0.75);
            doneBySport.run += Math.round(mins * 0.25);
          } else if (wo.sport === 'strength') doneBySport.strength += mins;
        }
      });

      totalPlannedMin += w.totalDurationMinutes;
      plannedBySport.swim += w.sportBreakdown.swimMinutes;
      plannedBySport.bike += w.sportBreakdown.bikeMinutes;
      plannedBySport.run += w.sportBreakdown.runMinutes;
      plannedBySport.strength += w.sportBreakdown.strengthMinutes;

      return {
        weekIndex: idx,
        weekNumber: w.weekNumber,
        plannedMin: w.totalDurationMinutes,
        doneMin: weekDoneMin,
        phase: w.phase,
      };
    });

    const maxWeekMin = Math.max(...weeklySeries.map((s) => Math.max(s.plannedMin, s.doneMin)), 60);

    return {
      totalPlannedMin,
      totalDoneMin,
      totalPlannedSessions,
      totalDoneSessions,
      totalDoneKm: Math.round(totalDoneKm * 10) / 10,
      adherencePct:
        totalPlannedSessions > 0
          ? Math.round((totalDoneSessions / totalPlannedSessions) * 100)
          : 0,
      doneBySport,
      plannedBySport,
      weeklySeries,
      maxWeekMin,
    };
  }, [plan]);

  const sportCards = [
    {
      id: 'swim',
      label: 'Nage',
      done: stats.doneBySport.swim,
      planned: stats.plannedBySport.swim,
      color: '#06B6D4',
      textClass: 'text-[#06B6D4]',
      Icon: Waves,
    },
    {
      id: 'bike',
      label: 'Vélo',
      done: stats.doneBySport.bike,
      planned: stats.plannedBySport.bike,
      color: '#F97316',
      textClass: 'text-[#F97316]',
      Icon: Bike,
    },
    {
      id: 'run',
      label: 'Course',
      done: stats.doneBySport.run,
      planned: stats.plannedBySport.run,
      color: '#10B981',
      textClass: 'text-[#10B981]',
      Icon: Footprints,
    },
    {
      id: 'strength',
      label: 'Muscu',
      done: stats.doneBySport.strength,
      planned: stats.plannedBySport.strength,
      color: '#8B5CF6',
      textClass: 'text-[#8B5CF6]',
      Icon: Dumbbell,
    },
  ];

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Desktop Header */}
      <div className="hidden lg:flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC]">
            Statistiques & Zones
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Volumes cumulés, tendances hebdomadaires, zones physiologiques et guides
          </p>
        </div>
      </div>

      {/* Segmented Control */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#131A26] border border-[#222D3E]">
        {[
          { id: 'trends', label: 'Tendances', Icon: BarChart3 },
          { id: 'zones', label: 'Zones & Chrono', Icon: Compass },
          { id: 'guides', label: 'Guides T1/T2', Icon: ShieldCheck },
        ].map(({ id, label, Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id as 'trends' | 'zones' | 'guides')}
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
      {/* SUB-TAB 1: TENDANCES & VOLUMES CUMULÉS                              */}
      {/* =================================================================== */}
      {subTab === 'trends' && (
        <div className="space-y-4">
          {/* 3 Top KPI Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="tt-card p-4 space-y-1 tabular-nums">
              <div className="flex items-center space-x-1.5 text-[11px] text-[#94A3B8]">
                <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Réalisé</span>
              </div>
              <div className="text-lg sm:text-2xl font-black text-[#F8FAFC]">
                {formatHours(stats.totalDoneMin)}
              </div>
              <div className="text-[10px] font-mono text-[#94A3B8]">
                / {formatHours(stats.totalPlannedMin)} plan
              </div>
            </div>

            <div className="tt-card p-4 space-y-1 tabular-nums">
              <div className="flex items-center space-x-1.5 text-[11px] text-[#94A3B8]">
                <MapPin className="w-3.5 h-3.5 text-[#06B6D4]" />
                <span>Distance</span>
              </div>
              <div className="text-lg sm:text-2xl font-black text-[#F8FAFC]">
                {stats.totalDoneKm} <span className="text-xs font-semibold text-[#94A3B8]">km</span>
              </div>
              <div className="text-[10px] font-mono text-[#94A3B8]">cumulés</div>
            </div>

            <div className="tt-card p-4 space-y-1 tabular-nums">
              <div className="flex items-center space-x-1.5 text-[11px] text-[#94A3B8]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Séances</span>
              </div>
              <div className="text-lg sm:text-2xl font-black text-[#10B981]">
                {stats.totalDoneSessions}
              </div>
              <div className="text-[10px] font-mono text-[#94A3B8]">
                / {stats.totalPlannedSessions} ({stats.adherencePct}%)
              </div>
            </div>
          </div>

          {/* Weekly Volume Bar Chart Card (Planned vs Completed) */}
          <div className="tt-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  Volume hebdomadaire (Planifié vs Réalisé)
                </h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Touchez une semaine pour l&apos;ouvrir dans Home
                </p>
              </div>
              <div className="flex items-center space-x-3 text-[11px] text-[#94A3B8]">
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#222D3E]" />
                  <span>Plan</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#F97316]" />
                  <span>Fait</span>
                </span>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar pb-1">
              <div className="flex items-end gap-2 min-w-[320px] h-44 pt-4">
                {stats.weeklySeries.map((wk) => {
                  const plannedH = Math.max(8, Math.round((wk.plannedMin / stats.maxWeekMin) * 100));
                  const doneH =
                    wk.doneMin > 0
                      ? Math.max(6, Math.round((wk.doneMin / stats.maxWeekMin) * 100))
                      : 0;
                  const isCurrent = wk.weekIndex === currentWeekIndex;

                  return (
                    <button
                      key={wk.weekNumber}
                      type="button"
                      onClick={() => onSelectWeek(wk.weekIndex)}
                      title={`Semaine ${wk.weekNumber} : ${formatHours(wk.doneMin)} / ${formatHours(wk.plannedMin)}`}
                      className="flex-1 min-w-[26px] h-full flex flex-col items-center justify-end group"
                    >
                      <div className="w-full max-w-[32px] flex-1 flex items-end justify-center relative">
                        {/* Planned background bar */}
                        <div
                          className={`w-full rounded-t-lg transition-all relative overflow-hidden ${
                            isCurrent
                              ? 'bg-[#2A374E] ring-1 ring-[#F97316]/60'
                              : 'bg-[#1D2738] group-hover:bg-[#27344A]'
                          }`}
                          style={{ height: `${plannedH}%` }}
                        >
                          {/* Completed overlay bar */}
                          {doneH > 0 && (
                            <div
                              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#F97316] to-[#FF7A1A] rounded-t-md transition-all"
                              style={{
                                height: `${Math.min(100, Math.round((wk.doneMin / Math.max(wk.plannedMin, 1)) * 100))}%`,
                              }}
                            />
                          )}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono mt-2 tabular-nums ${
                          isCurrent ? 'text-[#FF7A1A] font-extrabold' : 'text-[#94A3B8]'
                        }`}
                      >
                        S{wk.weekNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Cumulative Discipline Breakdown (2x2 Mobile / 4x1 Desktop) */}
          <div className="tt-card p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#F8FAFC]">Cumul par discipline</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {sportCards.map(({ id, label, done, planned, color, textClass, Icon }) => {
                const pct = planned > 0 ? Math.min(100, Math.round((done / planned) * 100)) : 0;
                return (
                  <div key={id} className="tt-surface-inner p-3.5 space-y-2.5 tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#94A3B8]">{label}</span>
                      <Icon className={`w-4 h-4 ${textClass}`} />
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-lg font-black text-[#F8FAFC]">{formatHours(done)}</span>
                      <span className="text-[11px] font-mono text-[#94A3B8]">
                        / {formatHours(planned)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#1B2434] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: ZONES & ESTIMATEUR CHRONO                                */}
      {/* =================================================================== */}
      {subTab === 'zones' && <ZonesCenter profile={profile} />}

      {/* =================================================================== */}
      {/* SUB-TAB 3: GUIDES & T1/T2                                           */}
      {/* =================================================================== */}
      {subTab === 'guides' && <BeginnerToolkit profile={profile} />}
    </div>
  );
};
