import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  ShieldCheck,
  Check,
  BellRing,
  Lock,
  LogOut,
  UserCheck,
  KeyRound
} from 'lucide-react';
import { UserRole } from '../../services/types';
import { AUTHORIZED_OFFICERS, OfficerProfile } from '../../services/auth';

interface HeaderProps {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  criticalCount: number;
  pendingCount: number;
  onSimulateAlarm?: () => void;
  onOpenLoginModal?: (targetRole?: UserRole) => void;
  onSignOut?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userRole,
  setUserRole,
  criticalCount,
  pendingCount,
  onSimulateAlarm,
  onOpenLoginModal,
  onSignOut
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const ss = now.getSeconds().toString().padStart(2, '0');
      setTimeStr(`${hh}:${mm}:${ss} IST`);

      const opts: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      };
      setDateStr(now.toLocaleDateString('en-IN', opts));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const currentOfficer: OfficerProfile =
    AUTHORIZED_OFFICERS.find((o) => o.id === userRole) || AUTHORIZED_OFFICERS[0];

  return (
    <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left: Division & Human-in-the-loop Indicator */}
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base font-bold text-slate-900 leading-tight">
              AI Block Planner
            </h1>
            <span className="text-slate-300">|</span>
            <span className="text-xs font-semibold text-slate-700">
              Central Railway • Mumbai Division
            </span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              Human-in-the-Loop • Officer Sanction Mandatory
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium flex items-center gap-2 mt-0.5 font-mono">
            <span>{dateStr}</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-800 font-bold">{timeStr}</span>
          </p>
        </div>
      </div>

      {/* Right: Actions, Active Officer Profile & Sign-In */}
      <div className="flex items-center gap-3">
        {/* Test Alert Button */}
        {onSimulateAlarm && (
          <button
            onClick={onSimulateAlarm}
            title="Inject real-time track / OHE telemetry alarm for simulation"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-200 transition-colors cursor-pointer"
          >
            <BellRing className="w-3.5 h-3.5 text-slate-500 hover:text-red-600 transition-colors" />
            <span>Test Alert</span>
          </button>
        )}

        {/* Officer Profile & Switcher */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen((o) => !o)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
          >
            <div
              className={`w-7 h-7 rounded-full ${currentOfficer.avatarBg} text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs`}
            >
              {currentOfficer.roleCode}
            </div>
            <div className="text-left leading-tight pr-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-slate-900">{currentOfficer.roleCode}</p>
                <span className="text-[10px] text-slate-400 font-medium font-mono">
                  ({currentOfficer.deptCode})
                </span>
              </div>
              <p className="text-[10px] text-slate-500 truncate max-w-[170px]">
                {currentOfficer.concurrenceRole}
              </p>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-150 ${
                dropdownOpen ? 'rotate-180 text-blue-600' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />

              {/* Dropdown Menu */}
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in">
                <div className="px-3 pb-2 border-b border-slate-100 mb-1 flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Authorized Officers Only
                  </p>
                  <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    Password Protected
                  </span>
                </div>

                {/* 5 Officers List with exact concurrence jurisdiction */}
                <div className="space-y-0.5 px-1.5 max-h-72 overflow-y-auto">
                  {AUTHORIZED_OFFICERS.map((officer) => {
                    const isSelected = userRole === officer.id;
                    return (
                      <button
                        key={officer.id}
                        onClick={() => {
                          setDropdownOpen(false);
                          if (onOpenLoginModal) {
                            onOpenLoginModal(officer.id);
                          } else {
                            setUserRole(officer.id);
                          }
                        }}
                        className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg ${officer.avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5`}
                        >
                          {officer.roleCode}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-slate-900">
                              {officer.roleCode}: {officer.name}
                            </p>
                            {isSelected && (
                              <span className="text-[10px] font-bold text-blue-600 flex items-center gap-1">
                                <Check className="w-3 h-3" /> Signed In
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-blue-800 font-medium leading-snug">
                            {officer.concurrenceRole}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            {officer.department}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Switch / Lock actions */}
                <div className="mt-2 pt-2 border-t border-slate-100 px-2 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenLoginModal?.(userRole);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                    <span>Sign In Dialog</span>
                  </button>

                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onSignOut?.();
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-red-50 text-xs font-semibold text-red-600 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
