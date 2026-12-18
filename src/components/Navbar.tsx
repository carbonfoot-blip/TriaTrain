import React, { useState } from 'react';
import {
  Home,
  ClipboardList,
  Watch,
  BarChart3,
  User,
  Activity,
  PlusCircle,
  Sparkles,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AthleteProfile, TrainingPlan } from '../types/triathlon';

export type AppTab = 'home' | 'bilan' | 'stats' | 'profile';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  profile: AthleteProfile;
  plan: TrainingPlan;
  currentWeekNumber: number;
  onOpenOnboarding: () => void;
  onOpenGarminSync: () => void;
  onOpenWhatsNew: () => void;
  onOpenWeeklySchedule: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  profile,
  plan,
  currentWeekNumber,
  onOpenOnboarding,
  onOpenGarminSync,
  onOpenWhatsNew,
  onOpenWeeklySchedule,
}) => {
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);

  const distanceTag = profile.raceObjective.distance
    .replace('run_', '')
    .replace('bike_', '')
    .replace('swim_', '')
    .toUpperCase();

  const mobileTitle =
    activeTab === 'home'
      ? `Semaine ${currentWeekNumber}`
      : activeTab === 'bilan'
        ? 'Bilan & Plan'
        : activeTab === 'stats'
          ? 'Statistiques'
          : 'Profil';

  return (
    <>
      {/* ================================================================= */}
      {/* DESKTOP FIXED LEFT SIDEBAR (>= 1024px)                            */}
      {/* ================================================================= */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-40 bg-[#0E1420]/95 backdrop-blur-md border-r border-[#222D3E]">
        {/* Brand */}
        <div
          onClick={() => setActiveTab('home')}
          className="flex items-center space-x-3 px-5 h-20 border-b border-[#222D3E]/80 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F97316] to-[#FF7A1A] p-[1.5px] shadow-accent-glow shrink-0">
            <div className="w-full h-full bg-[#0B0F17] rounded-[14px] flex items-center justify-center">
              <Activity className="w-5 h-5 text-[#F97316]" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-extrabold tracking-tight text-[#F8FAFC] group-hover:text-[#FF7A1A] transition">
                TriaTrain
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#F97316]/15 text-[#FF7A1A] border border-[#F97316]/30">
                {distanceTag}
              </span>
            </div>
            <p className="text-[11px] text-[#94A3B8] truncate">
              Sem. {currentWeekNumber}/{plan.totalWeeks} • {profile.raceObjective.raceName || 'Triathlon'}
            </p>
          </div>
        </div>

        {/* 5 Navigation Items (4 Tabs + Prominent Montre Sync Button) */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`w-full min-h-[44px] flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
              activeTab === 'home'
                ? 'bg-[#F97316]/15 text-[#FF7A1A] border border-[#F97316]/35 shadow-sm'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131A26] border border-transparent'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" />
            <span>Home</span>
          </button>

          {/* 2. Bilan */}
          <button
            type="button"
            onClick={() => setActiveTab('bilan')}
            className={`w-full min-h-[44px] flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
              activeTab === 'bilan'
                ? 'bg-[#F97316]/15 text-[#FF7A1A] border border-[#F97316]/35 shadow-sm'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131A26] border border-transparent'
            }`}
          >
            <ClipboardList className="w-5 h-5 shrink-0" />
            <span>Bilan</span>
          </button>

          {/* 3. Montre (Visually distinct primary action) */}
          <div className="py-2">
            <button
              type="button"
              onClick={onOpenGarminSync}
              className="w-full min-h-[48px] flex items-center justify-between px-4 py-3 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#FF7A1A] hover:brightness-110 text-[#0B0F17] font-extrabold text-sm shadow-accent-glow transition-all active:scale-[0.98]"
            >
              <span className="flex items-center space-x-2.5">
                <Watch className="w-5 h-5 shrink-0" />
                <span>Montre · Sync</span>
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-[#0B0F17]/15 text-[#0B0F17]">
                ↑↓
              </span>
            </button>
          </div>

          {/* 4. Stats */}
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`w-full min-h-[44px] flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
              activeTab === 'stats'
                ? 'bg-[#F97316]/15 text-[#FF7A1A] border border-[#F97316]/35 shadow-sm'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131A26] border border-transparent'
            }`}
          >
            <BarChart3 className="w-5 h-5 shrink-0" />
            <span>Stats</span>
          </button>

          {/* 5. Profile */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`w-full min-h-[44px] flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-[#F97316]/15 text-[#FF7A1A] border border-[#F97316]/35 shadow-sm'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131A26] border border-transparent'
            }`}
          >
            <User className="w-5 h-5 shrink-0" />
            <span>Profile</span>
          </button>
        </nav>

        {/* Sidebar Footer Quick Actions */}
        <div className="p-3 border-t border-[#222D3E]/80 space-y-2">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="w-full min-h-[44px] flex items-center space-x-2.5 px-3.5 py-2 rounded-xl bg-[#131A26] hover:bg-[#192232] border border-[#222D3E] text-xs font-semibold text-[#F8FAFC] transition"
          >
            <PlusCircle className="w-4 h-4 text-[#F97316]" />
            <span>Nouveau Plan</span>
          </button>

          <div className="flex items-center justify-between px-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex items-center space-x-2 min-w-0 group"
            >
              <div className="w-7 h-7 rounded-full bg-[#F97316]/20 border border-[#F97316]/40 flex items-center justify-center text-xs font-bold text-[#FF7A1A] shrink-0">
                {profile.name ? profile.name[0].toUpperCase() : 'A'}
              </div>
              <span className="text-xs font-medium text-[#94A3B8] group-hover:text-[#F8FAFC] truncate">
                {profile.name.split(' ')[0]}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenWhatsNew}
              title="Nouveautés v1.3"
              className="flex items-center space-x-1 px-2 py-1 rounded-lg bg-[#131A26] hover:bg-[#192232] border border-[#222D3E] text-[10px] font-mono font-bold text-[#94A3B8] hover:text-[#FF7A1A] transition"
            >
              <Sparkles className="w-3 h-3 text-[#F97316]" />
              <span>v1.3</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MOBILE MINIMALIST TOP HEADER (< 1024px)                           */}
      {/* ================================================================= */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0B0F17]/85 backdrop-blur-md border-b border-[#222D3E]/70">
        <div className="flex items-center justify-between h-14 px-4">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center space-x-2.5 min-h-[44px] min-w-0"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F97316] to-[#FF7A1A] p-[1.5px] shrink-0">
              <div className="w-full h-full bg-[#0B0F17] rounded-[10px] flex items-center justify-center">
                <Activity className="w-4 h-4 text-[#F97316]" />
              </div>
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className="text-base font-extrabold tracking-tight text-[#F8FAFC] truncate">
                  {mobileTitle}
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-[#131A26] text-[#FF7A1A] border border-[#222D3E]">
                  {distanceTag}
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setQuickMenuOpen(true)}
            aria-label="Menu rapide"
            className="w-11 h-11 rounded-xl bg-[#131A26] border border-[#222D3E] flex items-center justify-center text-[#94A3B8] active:scale-95 transition"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Quick Actions Sheet */}
      {quickMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm"
          onClick={() => setQuickMenuOpen(false)}
        >
          <div
            className="w-full bg-[#131A26] border-t border-[#222D3E] rounded-t-[24px] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#222D3E] rounded-full mx-auto mb-1" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#F8FAFC]">Actions rapides</span>
              <button
                type="button"
                onClick={() => setQuickMenuOpen(false)}
                className="w-10 h-10 rounded-xl bg-[#0E1420] border border-[#222D3E] flex items-center justify-center text-[#94A3B8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuickMenuOpen(false);
                  onOpenWeeklySchedule();
                }}
                className="w-full min-h-[48px] flex items-center space-x-3 px-4 py-3 rounded-2xl bg-[#0E1420] border border-[#222D3E] text-sm font-semibold text-[#F8FAFC]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#06B6D4]" />
                <span>Configurer ma semaine type</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickMenuOpen(false);
                  onOpenOnboarding();
                }}
                className="w-full min-h-[48px] flex items-center space-x-3 px-4 py-3 rounded-2xl bg-[#0E1420] border border-[#222D3E] text-sm font-semibold text-[#F8FAFC]"
              >
                <PlusCircle className="w-4 h-4 text-[#F97316]" />
                <span>Créer un nouveau plan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickMenuOpen(false);
                  onOpenWhatsNew();
                }}
                className="w-full min-h-[48px] flex items-center space-x-3 px-4 py-3 rounded-2xl bg-[#0E1420] border border-[#222D3E] text-sm font-semibold text-[#F8FAFC]"
              >
                <Sparkles className="w-4 h-4 text-[#10B981]" />
                <span>Nouveautés TriaTrain (v1.3)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MOBILE FIXED BOTTOM NAVIGATION BAR (5 BUTTONS + ELEVATED CENTER)  */}
      {/* ================================================================= */}
      <nav
        aria-label="Navigation principale"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bottom-nav-glass px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-end max-w-lg mx-auto">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition ${
              activeTab === 'home' ? 'text-[#F97316]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Home className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
            <span className="text-[10px] font-semibold mt-1">Home</span>
          </button>

          {/* 2. Bilan */}
          <button
            type="button"
            onClick={() => setActiveTab('bilan')}
            className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition ${
              activeTab === 'bilan' ? 'text-[#F97316]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <ClipboardList
              className={`w-5 h-5 ${activeTab === 'bilan' ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
            />
            <span className="text-[10px] font-semibold mt-1">Bilan</span>
          </button>

          {/* 3. Montre (CENTER ELEVATED CIRCLE BUTTON) */}
          <div className="flex flex-col items-center justify-end">
            <button
              type="button"
              onClick={onOpenGarminSync}
              aria-label="Synchroniser la montre (Upload & Download)"
              className="-mt-6 w-14 h-14 rounded-full bg-gradient-to-br from-[#F97316] to-[#FF7A1A] text-[#0B0F17] flex items-center justify-center border-[3px] border-[#0B0F17] ring-2 ring-[#F97316]/60 shadow-accent-glow active:scale-95 transition-transform"
            >
              <Watch className="w-6 h-6 stroke-[2.3]" />
            </button>
            <span className="text-[10px] font-bold text-[#FF7A1A] mt-0.5">Montre</span>
          </div>

          {/* 4. Stats */}
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition ${
              activeTab === 'stats' ? 'text-[#F97316]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <BarChart3
              className={`w-5 h-5 ${activeTab === 'stats' ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
            />
            <span className="text-[10px] font-semibold mt-1">Stats</span>
          </button>

          {/* 5. Profile */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition ${
              activeTab === 'profile' ? 'text-[#F97316]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <User className={`w-5 h-5 ${activeTab === 'profile' ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
            <span className="text-[10px] font-semibold mt-1">Profile</span>
          </button>
        </div>
      </nav>
    </>
  );
};
