import React from 'react';
import { Calendar, ArrowRight, Train } from 'lucide-react';
import { BlockWindow } from '../../services/types';

interface UpcomingBlocksTableProps {
  windows: BlockWindow[];
  onViewAll: () => void;
  onSelectWindow?: (window: BlockWindow) => void;
}

export const UpcomingBlocksTable: React.FC<UpcomingBlocksTableProps> = ({
  windows,
  onViewAll,
  onSelectWindow
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Today's Scheduled Blocks
            </h3>
            <p className="text-xs text-slate-500">
              Corridor maintenance windows for Mumbai Division
            </p>
          </div>
        </div>
        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
        >
          <span>View Timetable</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
              <th className="pb-2.5">Corridor</th>
              <th className="pb-2.5">Time</th>
              <th className="pb-2.5">Duration</th>
              <th className="pb-2.5">Block Type</th>
              <th className="pb-2.5">Conflict</th>
              <th className="pb-2.5 text-right">Approval Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {windows.slice(0, 4).map((w, index) => {
              const hasConflict = w.conflicts_count > 0;
              const isSanctioned = index !== 1; // realistic mix for demo: most sanctioned, one pending

              return (
                <tr
                  key={w.id}
                  onClick={() => onSelectWindow?.(w)}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  {/* Corridor */}
                  <td className="py-3">
                    <div className="font-bold text-slate-900">
                      {w.section_name}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Train className="w-3 h-3 text-slate-400" />
                      <span>{w.track || 'UP Main Line'}</span>
                    </div>
                  </td>

                  {/* Time */}
                  <td className="py-3 font-mono text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">{w.start_time}</span>
                    <span className="text-slate-400 mx-1">→</span>
                    <span>{w.end_time}</span>
                  </td>

                  {/* Duration */}
                  <td className="py-3 font-medium text-slate-800">
                    {w.duration_hrs} hrs
                  </td>

                  {/* Block Type */}
                  <td className="py-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                        w.block_type === 'Power'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {w.block_type} Block
                    </span>
                  </td>

                  {/* Conflict Badge */}
                  <td className="py-3">
                    {hasConflict ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                        CONFLICT
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        NO CONFLICT
                      </span>
                    )}
                  </td>

                  {/* Approval Status Badge */}
                  <td className="py-3 text-right">
                    {isSanctioned ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        SANCTIONED
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        PENDING
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
