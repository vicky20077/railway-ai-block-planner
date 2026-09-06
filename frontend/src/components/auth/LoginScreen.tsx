import React, { useState } from 'react';
import {
  Train,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  X
} from 'lucide-react';
import { UserRole } from '../../services/types';
import { AUTHORIZED_OFFICERS, OfficerProfile, authService } from '../../services/auth';

interface LoginScreenProps {
  onLoginSuccess: (officer: OfficerProfile) => void;
  isModal?: boolean;
  onCloseModal?: () => void;
  initialRole?: UserRole;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  isModal = false,
  onCloseModal,
  initialRole = 'DEN'
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const selectedOfficer = AUTHORIZED_OFFICERS.find((o) => o.id === selectedRole) || AUTHORIZED_OFFICERS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    setTimeout(() => {
      const result = authService.signIn(selectedRole, password);
      if (result.success && result.officer) {
        onLoginSuccess(result.officer);
      } else {
        setErrorMessage(result.error || 'Authentication failed. Please check password.');
      }
      setIsLoading(false);
    }, 250);
  };

  const handleQuickSelect = (officer: OfficerProfile) => {
    setSelectedRole(officer.id);
    setPassword(officer.defaultPassword);
    setErrorMessage(null);
  };

  const containerContent = (
    <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95">
      {/* Header with Railway Crest */}
      <div className="bg-[#0F172A] px-6 py-5 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <Train className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold tracking-tight">AI Block Planner</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                CR-BB
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Central Railway • Mumbai Division Operational Gateway
            </p>
          </div>
        </div>

        {isModal && onCloseModal && (
          <button
            onClick={onCloseModal}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Body */}
      <div className="p-6 space-y-5">
        {/* Title and Security Note */}
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Authorized Officer Authentication
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select your designation and enter your password for statutory sign-off.
          </p>
        </div>

        {/* Authorized Officer Selector (The 5 users requested) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Select Officer Designation
          </label>

          <div className="grid grid-cols-1 gap-2">
            {AUTHORIZED_OFFICERS.map((officer) => {
              const isSelected = selectedRole === officer.id;
              return (
                <div
                  key={officer.id}
                  onClick={() => {
                    setSelectedRole(officer.id);
                    setErrorMessage(null);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 shadow-xs ring-1 ring-blue-500/30'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg ${officer.avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs`}
                    >
                      {officer.roleCode}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {officer.roleCode}: {officer.name}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          ({officer.deptCode})
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-blue-900 leading-tight">
                        {officer.concurrenceRole}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickSelect(officer);
                      }}
                      title={`Fill password for ${officer.roleCode}`}
                      className="px-2 py-1 text-[10px] font-semibold rounded bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors shadow-2xs cursor-pointer"
                    >
                      Auto-Fill
                    </button>
                    <input
                      type="radio"
                      checked={isSelected}
                      onChange={() => setSelectedRole(officer.id)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Password for <span className="text-blue-700">{selectedOfficer.roleCode}</span> ({selectedOfficer.name})
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                Hint: <code className="bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-800">{selectedOfficer.defaultPassword}</code> or <code className="bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-800">rail2026</code>
              </span>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={`Enter password for ${selectedOfficer.roleCode}...`}
                autoFocus
                className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {errorMessage && (
              <div className="mt-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <span>Verifying Digital Credentials…</span>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Sign In as {selectedOfficer.roleCode}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Security Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5 text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Statutory Digital Sign-Off Protocol</span>
          </span>
          <span className="font-mono">Central Railway • CR-BB</span>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
        {containerContent}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
      {containerContent}
    </div>
  );
};
