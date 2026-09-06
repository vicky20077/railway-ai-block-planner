import React, { useState, useEffect } from 'react';
import {
  TrainTrack,
  Train,
  AlertTriangle,
  Clock,
  Layers,
  Sparkles,
  Filter,
  CheckCircle2,
  Cpu,
  Radio,
  MapPin,
  ArrowRight,
  Search,
  ShieldAlert,
  Navigation
} from 'lucide-react';
import { RailwayLeafletMap } from './RailwayLeafletMap';
import { TrackDetailsPanel } from './TrackDetailsPanel';
import { TrainSearchModal } from './TrainSearchModal';
import {
  CR_TRACK_SEGMENTS,
  CR_LIVE_TRAINS,
  TrackSegment,
  LiveTrain
} from './RailwayMapData';
import { api } from '../../services/api';

interface TrainCorridorViewProps {
  onGoToOptimization: () => void;
}

export const TrainCorridorView: React.FC<TrainCorridorViewProps> = ({
  onGoToOptimization
}) => {
  const [selectedTrack, setSelectedTrack] = useState<TrackSegment>(
    CR_TRACK_SEGMENTS.find((t) => t.id === 'TRK-KYN-KJT') || CR_TRACK_SEGMENTS[0]
  );
  const [filterMode, setFilterMode] = useState<'ALL' | 'BLOCKED' | 'CRITICAL' | 'TRAINS' | 'GHAT'>('ALL');
  const [simulatedTrainNo, setSimulatedTrainNo] = useState<string | undefined>(undefined);
  const [simulatedDelayMins, setSimulatedDelayMins] = useState<number | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'info' | 'alert' | 'success' } | null>(null);

  // Lifted live trains state
  const [liveTrains, setLiveTrains] = useState<LiveTrain[]>(CR_LIVE_TRAINS);
  const [trackedTrainId, setTrackedTrainId] = useState<string | undefined>('TRN-22225');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Global shortcut (Ctrl+K or /) to open Search Train modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter active trains on currently selected track
  const activeTrainsOnSelectedTrack = liveTrains.filter(
    (train) => train.trackSegmentId === selectedTrack.id
  );

  const showToast = (text: string, type: 'info' | 'alert' | 'success' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleSelectTrack = (track: TrackSegment) => {
    setSelectedTrack(track);
  };

  const handleTrackTrain = (train: LiveTrain | null) => {
    if (!train) {
      setTrackedTrainId(undefined);
      return;
    }

    setTrackedTrainId(train.id);
    const matchedTrack = CR_TRACK_SEGMENTS.find((t) => t.id === train.trackSegmentId);
    if (matchedTrack) {
      setSelectedTrack(matchedTrack);
    }
    showToast(`🎯 Tracking #${train.trainNo} ${train.trainName} on ${train.assignedTrack}`, 'info');
  };

  const handleToggleBlockTrain = async (trainNo: string) => {
    const targetTrain = liveTrains.find((t) => t.trainNo === trainNo);
    if (!targetTrain) return;

    const willBlock = !targetTrain.isBlocked && targetTrain.status !== 'HELD_AT_SIGNAL';

    setLiveTrains((prev) =>
      prev.map((t) => {
        if (t.trainNo === trainNo) {
          return {
            ...t,
            isBlocked: willBlock,
            status: willBlock ? 'HELD_AT_SIGNAL' : 'ON_TIME',
            speedKmph: willBlock ? 0 : t.baseSpeedKmph || 80,
            blockedAt: willBlock ? new Date().toLocaleTimeString() : undefined
          };
        }
        return t;
      })
    );

    if (willBlock) {
      showToast(`🚨 Train #${trainNo} (${targetTrain.trainName}) has been BLOCKED & held at signal by Section Controller.`, 'alert');
      try {
        await api.blockTrain(trainNo, 'Section Signal Hold');
      } catch (e) {
        console.warn('API sync fallback', e);
      }
    } else {
      showToast(`✅ Train #${trainNo} (${targetTrain.trainName}) UNBLOCKED. Regular scheduled run resumed.`, 'success');
      try {
        await api.unblockTrain(trainNo);
      } catch (e) {
        console.warn('API sync fallback', e);
      }
    }
  };

  const handleSimulateDelay = async (trainNo: string, delayMins: number) => {
    try {
      await api.simulateTrainDelay(trainNo, delayMins);
      setSimulatedTrainNo(trainNo);
      setSimulatedDelayMins(delayMins);
      showToast(`🚨 Simulated +${delayMins} min delay on Train #${trainNo}. Real-time headway & conflict recalculation triggered.`, 'alert');
    } catch {
      setSimulatedTrainNo(trainNo);
      setSimulatedDelayMins(delayMins);
      showToast(`🚨 Simulated +${delayMins} min delay on Train #${trainNo}. Real-time headway updated.`, 'alert');
    }
  };

  const blockedCount = liveTrains.filter((t) => t.isBlocked || t.status === 'HELD_AT_SIGNAL').length;

  return (
    <div className="flex flex-col gap-3 h-[calc(100vh-125px)] min-h-[620px]">
      {/* ── 1. Top Control Bar: Filters, Search & Summary ── */}
      <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
            <TrainTrack className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-tight flex items-center gap-2">
              <span>Interactive Real-World Railway Map</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                Central Railway • Mumbai Division
              </span>
              {blockedCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-300 animate-pulse">
                  🛑 {blockedCount} Train{blockedCount > 1 ? 's' : ''} Blocked
                </span>
              )}
            </h2>
            <p className="text-[11px] text-slate-500">
              Search trains to live track GPS movement, impose signal blocks, or inspect corridor maintenance windows
            </p>
          </div>
        </div>

        {/* Action Controls: Search & Track Filters */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          {/* Prominent Search Train Button */}
          <button
            onClick={() => setIsSearchModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg font-bold text-xs transition-all shadow-2xs hover:shadow-md cursor-pointer shrink-0"
            title="Search trains to track or block (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Train</span>
            <span className="text-[10px] bg-blue-500/60 px-1.5 py-0.2 rounded font-mono text-white/90">
              Ctrl+K
            </span>
          </button>

          <div className="w-[1px] h-5 bg-slate-200 shrink-0" />

          {/* Quick Track Status Filters */}
          {[
            { id: 'ALL', label: 'All Tracks (7)' },
            { id: 'CRITICAL', label: '🔴 Safety-Critical (3)' },
            { id: 'BLOCKED', label: '🟠 Blocked Windows (2)' },
            { id: 'GHAT', label: '⛰️ Bhor Ghat 1:37' }
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilterMode(btn.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer shrink-0 ${
                filterMode === btn.id
                  ? 'bg-slate-900 text-white shadow-2xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Notification Toast ── */}
      {toastMessage && (
        <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2 shrink-0 ${
          toastMessage.type === 'alert'
            ? 'bg-red-50 border border-red-200 text-red-900'
            : toastMessage.type === 'success'
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
            : 'bg-blue-50 border border-blue-200 text-blue-900'
        }`}>
          {toastMessage.type === 'alert' ? (
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
          ) : toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <Navigation className="w-4 h-4 text-blue-600 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-auto text-slate-400 hover:text-slate-600 font-bold px-1.5"
          >
            ×
          </button>
        </div>
      )}

      {/* ── 2. Main Body: Interactive Map (Main Interface) + Compact Right-Side Panel ── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-0 overflow-hidden">
        {/* Real-World Map Container (Occupies 8 Cols) */}
        <div className="lg:col-span-8 h-full min-h-[400px]">
          <RailwayLeafletMap
            selectedTrackId={selectedTrack.id}
            onSelectTrack={handleSelectTrack}
            filterMode={filterMode}
            simulatedDelayTrain={simulatedTrainNo}
            simulatedDelayMins={simulatedDelayMins}
            liveTrains={liveTrains}
            setLiveTrains={setLiveTrains}
            trackedTrainId={trackedTrainId}
            onTrackTrain={handleTrackTrain}
            onToggleBlockTrain={handleToggleBlockTrain}
            onOpenSearch={() => setIsSearchModalOpen(true)}
            onSimulateDelay={handleSimulateDelay}
          />
        </div>

        {/* Compact Right-Side Details & AI Conflict Panel (Occupies 4 Cols) */}
        <div className="lg:col-span-4 h-full min-h-0">
          <TrackDetailsPanel
            selectedTrack={selectedTrack}
            activeTrainsOnTrack={activeTrainsOnSelectedTrack}
            onGoToOptimization={onGoToOptimization}
            onSimulateDelay={handleSimulateDelay}
            onTrackTrain={handleTrackTrain}
            onToggleBlockTrain={handleToggleBlockTrain}
            trackedTrainId={trackedTrainId}
          />
        </div>
      </div>

      {/* ── 3. Train Search & Tracking Command Palette Modal ── */}
      <TrainSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        trains={liveTrains}
        tracks={CR_TRACK_SEGMENTS}
        onTrackTrain={handleTrackTrain}
        onToggleBlockTrain={handleToggleBlockTrain}
        onSelectTrack={handleSelectTrack}
        currentTrackedTrainId={trackedTrainId}
      />
    </div>
  );
};
