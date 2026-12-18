import React from 'react';
import { ArrowRight, Clock, MapPin, CheckCircle2 } from 'lucide-react';
import { TrainingPlan, TrainingPhase } from '../types/triathlon';

interface PlanOverviewProps {
  plan: TrainingPlan;
  currentWeekIndex: number;
  onSelectWeek: (weekIndex: number) => void;
}

export const PlanOverview: React.FC<PlanOverviewProps> = ({
  plan,
  currentWeekIndex,
  onSelectWeek,
}) => {
  const getPhaseBadge = (phase: TrainingPhase) => {
    switch (phase) {
      case 'base':
        return {
          badge: 'bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/30',
          name: 'Base',
        };
      case 'build':
        return {
          badge: 'bg-[#F97316]/15 text-[#FF7A1A] border-[#F97316]/30',
          name: 'Build',
        };
      case 'peak':
        return {
          badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
          name: 'Peak',
        };
      case 'taper':
        return {
          badge: 'bg-[#8B5CF6]/15 text-[#A78BFA] border-[#8B5CF6]/30',
          name: 'Affûtage',
        };
      case 'race_week':
        return {
          badge: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
          name: 'Course',
        };
    }
  };

  const formatHours = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m < 10 ? '0' : ''}${m}`;
  };

  const maxWeeklyMinutes = Math.max(...plan.weeks.map((w) => w.totalDurationMinutes), 60);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-base font-bold text-[#F8FAFC]">
            Périodisation ({plan.totalWeeks} semaines)
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Cliquez sur une semaine pour ouvrir son programme
          </p>
        </div>
      </div>

      {/* Responsive 1 / 2 / 3 Column Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {plan.weeks.map((week, idx) => {
          const phaseStyle = getPhaseBadge(week.phase);
          const isCurrent = idx === currentWeekIndex;
          const activeWorkouts = week.workouts.filter((w) => w.sport !== 'rest');
          const completedWorkouts = activeWorkouts.filter((w) => w.status === 'completed');
          const volumePct = Math.round((week.totalDurationMinutes / maxWeeklyMinutes) * 100);

          return (
            <button
              key={week.weekNumber}
              type="button"
              onClick={() => onSelectWeek(idx)}
              className={`group text-left tt-card-interactive p-4 sm:p-5 flex flex-col justify-between space-y-4 ${
                isCurrent ? 'ring-1 ring-[#F97316] border-[#F97316]/60' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-base font-black text-[#F8FAFC] tabular-nums">
                      Semaine {week.weekNumber}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F97316] text-[#0B0F17] font-extrabold uppercase">
                        Actuelle
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full border uppercase font-bold ${phaseStyle.badge}`}
                  >
                    {phaseStyle.name}
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#F8FAFC] truncate">{week.phaseTitle}</p>
                <p className="text-[11px] text-[#94A3B8] line-clamp-2">{week.phaseDescription}</p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#222D3E]">
                <div className="flex items-center justify-between text-xs text-[#94A3B8] font-mono tabular-nums">
                  <span className="flex items-center space-x-1 text-[#F8FAFC]">
                    <Clock className="w-3.5 h-3.5 text-[#06B6D4]" />
                    <span>{formatHours(week.totalDurationMinutes)}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                    <span>{week.totalDistanceKm} km</span>
                  </span>
                  <span className="flex items-center space-x-1 text-[#10B981]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {completedWorkouts.length}/{activeWorkouts.length}
                    </span>
                  </span>
                </div>

                <div className="w-full h-1.5 bg-[#0E1420] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#F97316] to-[#FF7A1A] rounded-full"
                    style={{ width: `${volumePct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#94A3B8] pt-0.5">
                  <span className="font-mono">{week.startDate}</span>
                  <span className="inline-flex items-center space-x-1 text-[#FF7A1A] font-semibold group-hover:translate-x-0.5 transition">
                    <span>Ouvrir</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
