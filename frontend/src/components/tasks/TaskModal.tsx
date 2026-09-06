import React, { useState } from 'react';
import { X, Sparkles, AlertCircle, ShieldAlert, Cpu, CheckCircle } from 'lucide-react';
import { MaintenanceTask, DepartmentCode, PriorityLevel, BlockType } from '../../services/types';
import { api } from '../../services/api';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskCreated: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onTaskCreated
}) => {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState<DepartmentCode>('TMS');
  const [sectionId, setSectionId] = useState('KYN-KJT');
  const [locationKm, setLocationKm] = useState('54.2 - 58.0');
  const [track, setTrack] = useState('UP FAST');
  const [priority, setPriority] = useState<PriorityLevel>('CRITICAL');
  const [dueDate, setDueDate] = useState('2026-08-30');
  const [durationHrs, setDurationHrs] = useState<number>(3.5);
  const [blockType, setBlockType] = useState<BlockType>('Traffic');
  const [machineRequired, setMachineRequired] = useState('Unimat Tamping Machine');
  const [speedRestriction, setSpeedRestriction] = useState<number | undefined>(30);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const sectionNames: Record<string, string> = {
        'CSTM-DDR': 'CSMT – Dadar',
        'DDR-CLA': 'Dadar – Kurla',
        'CLA-THN': 'Kurla – Thane',
        'THN-KYN': 'Thane – Kalyan',
        'KYN-KJT': 'Kalyan – Karjat',
        'KJT-LON': 'Karjat – Lonavla (Ghat)',
      };

      await api.createTask({
        title,
        department,
        section_id: sectionId,
        section_name: sectionNames[sectionId] || sectionId,
        location_km: locationKm,
        track,
        priority,
        due_date: dueDate,
        estimated_duration_hrs: Number(durationHrs),
        required_block_type: blockType,
        machine_required: machineRequired || null,
        speed_restriction_kmph: speedRestriction ? Number(speedRestriction) : null,
      });

      onTaskCreated();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              +
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Create Maintenance Task</h3>
              <p className="text-xs text-slate-500">Auto-scores priority with Scikit-learn AI model</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-4 text-xs">
          {/* Title */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Task Title / Defect Description *
            </label>
            <input
              required
              type="text"
              placeholder="e.g. Ultrasonic Flaw Flange Crack Rectification"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/30 font-medium"
            />
          </div>

          {/* Department and Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Department *</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as DepartmentCode)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              >
                <option value="TMS">TMS (Track / P-Way)</option>
                <option value="SMMS">SMMS (Signal & Telecom)</option>
                <option value="TDMS">TDMS (Traction / OHE)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Initial Priority Grade *</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              >
                <option value="CRITICAL">CRITICAL (Immediate)</option>
                <option value="HIGH">HIGH (&lt; 7 Days)</option>
                <option value="MEDIUM">MEDIUM (Regular)</option>
                <option value="LOW">LOW (Deferred)</option>
              </select>
            </div>
          </div>

          {/* Section and Location Km */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Section (Mumbai Div) *</label>
              <select
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              >
                <option value="CSTM-DDR">CSMT – Dadar (4 Lines)</option>
                <option value="DDR-CLA">Dadar – Kurla (4 Lines)</option>
                <option value="CLA-THN">Kurla – Thane (4 Lines)</option>
                <option value="THN-KYN">Thane – Kalyan (4 Lines)</option>
                <option value="KYN-KJT">Kalyan – Karjat (Mainline)</option>
                <option value="KJT-LON">Karjat – Lonavla (1:37 Ghat)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Location Km / Mast No *</label>
              <input
                required
                type="text"
                placeholder="e.g. Km 64.2 - 68.0"
                value={locationKm}
                onChange={(e) => setLocationKm(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
          </div>

          {/* Track Line and Required Block Type */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Track Line</label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              >
                <option value="UP">UP Line</option>
                <option value="DOWN">DOWN Line</option>
                <option value="UP FAST">UP FAST</option>
                <option value="DN FAST">DOWN FAST</option>
                <option value="UP SLOW">UP SLOW</option>
                <option value="DN SLOW">DOWN SLOW</option>
                <option value="MID LINE">MID LINE (Ghat)</option>
                <option value="BOTH">BOTH Tracks</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Block Type</label>
              <select
                value={blockType}
                onChange={(e) => setBlockType(e.target.value as BlockType)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              >
                <option value="Traffic">Traffic Block</option>
                <option value="Power">Power Block (OHE)</option>
                <option value="Integrated">Integrated Joint Block</option>
                <option value="Shadow">Shadow Block</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Duration (Hrs)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="8"
                value={durationHrs}
                onChange={(e) => setDurationHrs(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
          </div>

          {/* Machine and Due Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Track Machine Required</label>
              <input
                type="text"
                placeholder="e.g. Tower Wagon, RG-30, CSM"
                value={machineRequired}
                onChange={(e) => setMachineRequired(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Target Due Date *</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
          </div>

          {/* AI Banner Notice */}
          <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl flex items-start gap-2.5 text-blue-900">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-snug">
              Upon submission, the Scikit-learn AI engine will evaluate track geometry, safety risk, and overdue status to generate an instant calibrated Priority Score (0-100).
            </p>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold rounded-xl hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Calculating AI Score...' : 'Submit & Score Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
