import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';

interface EmergencyAlertProps {
  criticalCount: number;
  onViewCritical: () => void;
}

export const EmergencyAlert: React.FC<EmergencyAlertProps> = ({
  criticalCount,
  onViewCritical
}) => {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center shrink-0 text-white shadow-xs">
          <AlertCircle className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-red-900 tracking-tight flex items-center gap-2">
              <span>🚨</span>
              <span>{criticalCount} URGENT SAFETY ISSUES</span>
            </h2>
          </div>
          <p className="text-xs text-red-700 font-medium mt-0.5">
            Immediate officer attention required
          </p>
        </div>
      </div>

      <button
        onClick={onViewCritical}
        className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors shrink-0 self-start sm:self-center cursor-pointer"
      >
        <span>Review Now</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
