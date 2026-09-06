import React, { useState } from 'react';
import {
  CalendarDays,
  Clock,
  Download,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Filter,
  Train,
  Zap,
  ArrowRight
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { BlockWindow, MaintenanceTask } from '../../services/types';
import { api } from '../../services/api';

interface WeeklyMonthlyPlanViewProps {
  blockWindows: BlockWindow[];
  tasks: MaintenanceTask[];
  onGoToApproval: () => void;
}

export const WeeklyMonthlyPlanView: React.FC<WeeklyMonthlyPlanViewProps> = ({
  blockWindows,
  tasks,
  onGoToApproval
}) => {
  const [viewMode, setViewMode] = useState<'GANTT' | 'WEEK' | 'MONTH'>('GANTT');
  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [selectedWindow, setSelectedWindow] = useState<BlockWindow | null>(null);
  const [isRescheduling, setIsRescheduling] = useState<boolean>(false);
  const [rescheduleStart, setRescheduleStart] = useState<string>('10:00');
  const [rescheduleEnd, setRescheduleEnd] = useState<string>('14:00');
  const [validationResult, setValidationResult] = useState<any | null>(null);

  const sections = [
    { id: 'ALL', name: 'All Corridor Sections' },
    { id: 'CSMT-DDR', name: 'CSMT – Dadar' },
    { id: 'DDR-CLA', name: 'Dadar – Kurla' },
    { id: 'CLA-THN', name: 'Kurla – Thane' },
    { id: 'THN-KYN', name: 'Thane – Kalyan' },
    { id: 'KYN-KJT', name: 'Kalyan – Karjat' },
    { id: 'KJT-LON', name: 'Karjat – Lonavla (Ghat)' },
  ];

  const filteredWindows = blockWindows.filter(
    (w) => selectedSection === 'ALL' || w.section_id === selectedSection
  );

  // Validate proposed reschedule slot against train timetable
  const handleValidateSlot = async () => {
    if (!selectedWindow) return;
    try {
      const res = await api.validateReschedule({
        block_id: selectedWindow.id,
        section_id: selectedWindow.section_id,
        track: selectedWindow.track,
        start_time: rescheduleStart,
        end_time: rescheduleEnd,
        block_type: selectedWindow.block_type,
      });
      setValidationResult(res);
    } catch (e) {
      console.error(e);
    }
  };

  // Export official PDF Joint Operating Circular
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('CENTRAL RAILWAY - MUMBAI DIVISION', 14, 20);
    doc.setFontSize(11);
    doc.text('WEEKLY INTEGRATED MAINTENANCE BLOCK ROSTER', 14, 28);
    doc.setFontSize(9);
    doc.text(`Generated on: ${new Date().toLocaleString()} | Official Circular Ref: CR/BB/OPTG/2026/W22`, 14, 34);

    const tableData = filteredWindows.map((w) => [
      w.id,
      w.section_name,
      w.track,
      w.start_time,
      w.end_time,
      `${w.duration_hrs}h`,
      w.block_type,
      w.assigned_departments.join(' + ') || 'TDMS/TMS',
      w.status
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Block ID', 'Section', 'Track Line', 'Start', 'End', 'Duration', 'Type', 'Departments', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [15, 30, 54] },
      styles: { fontSize: 8 }
    });

    doc.save('Indian_Railways_Block_Plan_Mumbai_Division.pdf');
  };

  // Export Excel / CSV
  const exportExcel = () => {
    const exportData = filteredWindows.map((w) => ({
      'Block ID': w.id,
      'Section Name': w.section_name,
      'Track Line': w.track,
      'Start Time': w.start_time,
      'End Time': w.end_time,
      'Duration (Hours)': w.duration_hrs,
      'Block Type': w.block_type,
      'Departments': w.assigned_departments.join(', '),
      'Status': w.status,
      'Efficiency %': w.efficiency_score,
      'Tasks Assigned': w.assigned_tasks ? w.assigned_tasks.map((t) => t.title).join(' | ') : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Block_Schedule');
    XLSX.writeFile(wb, 'CR_Mumbai_Maintenance_Blocks.xlsx');
  };

  // 24 Hour timeline hours
  const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

  return (
    <div className="space-y-6">
      {/* Header with Export Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20">
              <CalendarDays className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Weekly / Monthly Corridor Timetable &amp; Gantt Plan
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Interactive maintenance block slot allocation, conflict-free timetable scheduling, and Joint Operating Circular export
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setViewMode('GANTT')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'GANTT' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Gantt View
            </button>
            <button
              onClick={() => setViewMode('WEEK')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'WEEK' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Week Grid
            </button>
            <button
              onClick={() => setViewMode('MONTH')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'MONTH' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Month View
            </button>
          </div>

          {/* Export Buttons */}
          <button
            onClick={exportPDF}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Circular PDF</span>
          </button>
          <button
            onClick={exportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Filter and Section Selector */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-700">Filter Section:</span>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 font-medium text-slate-800 focus:outline-hidden"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4 text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-600"></span> Power Block (OHE)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-600"></span> Traffic Block (Track)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-purple-600"></span> Integrated Joint Block
          </span>
        </div>
      </div>

      {/* Gantt Timetable View */}
      {viewMode === 'GANTT' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 overflow-hidden">
          <div className="pb-3 border-b border-slate-100 mb-4 flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              24-Hour Section Block Timeline vs Passenger Train Paths
            </h3>
            <span className="text-xs text-slate-500 font-medium">Click any block bar to test slot rescheduling &amp; conflict validation</span>
          </div>

          {/* Timeline Chart Container */}
          <div className="overflow-x-auto">
            <div className="min-w-[900px]">
              {/* Hour Headers */}
              <div className="grid grid-cols-24 gap-0 border-b border-slate-200 pb-2 text-[10px] font-mono font-bold text-slate-400 text-center">
                {hours.map((h, i) => (
                  <div key={h} className="border-r border-slate-100 last:border-none">
                    {i % 2 === 0 ? h : ''}
                  </div>
                ))}
              </div>

              {/* Corridor Rows */}
              <div className="divide-y divide-slate-100 pt-2 space-y-3">
                {sections.slice(1).map((sec) => {
                  const secWindows = filteredWindows.filter((w) => w.section_id === sec.id);
                  return (
                    <div key={sec.id} className="py-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-slate-800">{sec.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">4 Lines (UP/DN Fast, UP/DN Slow)</span>
                      </div>

                      {/* 24-Hour Track Slot Background */}
                      <div className="relative h-10 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex items-center">
                        {/* Night & Midday Optimal Zones */}
                        <div className="absolute left-[4.1%] w-[12.5%] h-full bg-emerald-100/40 border-r border-emerald-200/50 pointer-events-none"></div>
                        <div className="absolute left-[45.8%] w-[12.5%] h-full bg-amber-100/30 border-r border-amber-200/50 pointer-events-none"></div>

                        {/* Scheduled Block Bars */}
                        {secWindows.map((w, idx) => {
                          // Rough left/width calculation from start/end times
                          let leftPct = (idx * 28 + 10) % 75;
                          if (w.start_time.includes('10:00')) leftPct = 41.6;
                          if (w.start_time.includes('22:00')) leftPct = 91.6;
                          if (w.start_time.includes('01:00')) leftPct = 4.16;
                          if (w.start_time.includes('11:00')) leftPct = 45.8;

                          const widthPct = (w.duration_hrs / 24) * 100;

                          return (
                            <div
                              key={w.id}
                              onClick={() => {
                                setSelectedWindow(w);
                                setIsRescheduling(true);
                              }}
                              style={{
                                left: `${leftPct}%`,
                                width: `${Math.max(12, widthPct)}%`,
                              }}
                              className={`absolute h-7 rounded-lg text-white font-bold text-[10px] px-2 flex items-center justify-between shadow-md cursor-pointer transition-all hover:scale-105 hover:z-20 ${
                                w.block_type === 'Power'
                                  ? 'bg-blue-600 hover:bg-blue-700'
                                  : w.block_type === 'Traffic'
                                  ? 'bg-emerald-600 hover:bg-emerald-700'
                                  : 'bg-purple-600 hover:bg-purple-700'
                              }`}
                            >
                              <span className="truncate">{w.id} ({w.block_type})</span>
                              <span className="font-mono text-[9px] bg-black/20 px-1 rounded">{w.duration_hrs}h</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Week Grid View */}
      {viewMode === 'WEEK' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, dIdx) => (
            <div key={day} className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">{day}</p>
                <span className="text-[10px] text-slate-400 font-mono">May {26 + dIdx}</span>
              </div>

              <div className="space-y-2">
                {filteredWindows.slice(dIdx % 3, (dIdx % 3) + 2).map((win) => (
                  <div
                    key={win.id}
                    onClick={() => {
                      setSelectedWindow(win);
                      setIsRescheduling(true);
                    }}
                    className="p-2.5 rounded-xl border border-blue-100 bg-blue-50/40 hover:bg-blue-100/50 transition-colors cursor-pointer space-y-1 text-xs"
                  >
                    <p className="font-bold text-slate-900 truncate">{win.section_name}</p>
                    <p className="text-[10px] font-mono text-blue-700 font-semibold">{win.start_time} - {win.duration_hrs}h</p>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white text-slate-600 uppercase border border-slate-200">
                      {win.block_type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule & Conflict Validation Drawer / Modal */}
      {isRescheduling && selectedWindow && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Reschedule &amp; Validate Block Slot
                </h3>
                <p className="text-xs text-slate-500">{selectedWindow.id} • {selectedWindow.section_name}</p>
              </div>
              <button
                onClick={() => setIsRescheduling(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Proposed Start Time</label>
                  <input
                    type="text"
                    value={rescheduleStart}
                    onChange={(e) => setRescheduleStart(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Proposed End Time</label>
                  <input
                    type="text"
                    value={rescheduleEnd}
                    onChange={(e) => setRescheduleEnd(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <button
                onClick={handleValidateSlot}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Check Real-Time Train Conflicts (COA)
              </button>

              {validationResult && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    validationResult.is_valid
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {validationResult.is_valid ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                    )}
                    <span>{validationResult.recommendation}</span>
                  </div>
                  <p className="text-[11px] opacity-80">
                    {validationResult.conflict_count === 0
                      ? 'No passenger or freight train clashes detected on this corridor window.'
                      : `Detected ${validationResult.conflict_count} potential train headway overlap(s).`}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setIsRescheduling(false)}
                className="px-4 py-2 text-slate-600 font-semibold rounded-xl hover:bg-slate-100 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setIsRescheduling(false);
                  onGoToApproval();
                }}
                className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-colors flex items-center gap-2"
              >
                <span>Send to Review &amp; Approval</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
