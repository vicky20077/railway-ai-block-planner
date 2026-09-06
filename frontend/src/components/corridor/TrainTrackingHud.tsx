import React, { useState } from 'react';
import {
  LiveTrain,
  TrackSegment
} from './RailwayMapData';
import {
  Train,
  Navigation,
  ShieldAlert,
  AlertTriangle,
  Play,
  Pause,
  MapPin,
  Clock,
  Gauge,
  Radio,
  X,
  Compass,
  ArrowRight,
  Maximize2,
  CheckCircle2,
  SlidersHorizontal,
  Layers
} from 'lucide-react';

interface TrainTrackingHudProps {
  train: LiveTrain;
  trackSegment?: TrackSegment;
  onClose: () => void;
  onCenter: () => void;
  onToggleBlock: (trainNo: string) => void;
  onSimulateDelay?: (trainNo: string, delayMins: number) => void;
  onSelectTrack?: (track: TrackSegment) => void;
}

export const TrainTrackingHud: React.FC<TrainTrackingHudProps> = ({
  train,
  trackSegment,
  onClose,
  onCenter,
  onToggleBlock,
  onSimulateDelay,
  onSelectTrack
}) => {
  const [delayInput, setDelayInput] = useState(15);
  const isBlocked = train.isBlocked || train.status === 'HELD_AT_SIGNAL';
  const isDelayed = train.delayMinutes > 5;
  const isVandeBharat = train.type === 'VANDE_BHARAT';

  return (
    <div className="absolute top-14 left-3 z-30 w-84 md:w-96 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-2xl text-white overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200">
      {/* ── Top Header Strip ── */}
      <div className="p-3.5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-md shrink-0 ${
            isBlocked
              ? 'bg-red-600 animate-pulse'
              : isVandeBharat
              ? 'bg-blue-600 ring-2 ring-blue-400/40'
              : 'bg-emerald-600'
          }`}>
            <Train className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-extrabold text-sm text-white tracking-wide">
                #{train.trainNo}
              </span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                isBlocked
                  ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                  : isVandeBharat
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}>
                {train.type.replace('_', ' ')}
              </span>
            </div>
            <h4 className="text-xs font-semibold text-slate-300 truncate">
              {train.trainName}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onCenter}
            title="Center Map on Train"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            title="Close Tracking HUD"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-900/40 text-slate-400 hover:text-red-300 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── Status Banner ── */}
      <div className={`px-3.5 py-2 text-xs flex items-center justify-between border-b ${
        isBlocked
          ? 'bg-red-950/80 border-red-800/60 text-red-200'
          : isDelayed
          ? 'bg-amber-950/60 border-amber-800/60 text-amber-200'
          : 'bg-emerald-950/50 border-emerald-800/50 text-emerald-200'
      }`}>
        <div className="flex items-center gap-2 font-bold">
          <span className={`relative flex h-2.5 w-2.5 shrink-0`}>
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              isBlocked ? 'bg-red-400' : isDelayed ? 'bg-amber-400' : 'bg-emerald-400'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
              isBlocked ? 'bg-red-500' : isDelayed ? 'bg-amber-500' : 'bg-emerald-500'
            }`}></span>
          </span>
          <span>
            {isBlocked
              ? '🚨 SIGNAL HOLD • TRAIN BLOCKED'
              : isDelayed
              ? `DELAYED +${train.delayMinutes} MINS`
              : 'RUNNING ON-TIME (CLEAR CORRIDOR)'}
          </span>
        </div>
        <span className="font-mono text-[11px] opacity-90">
          {train.direction} Line
        </span>
      </div>

      {/* ── Telemetry & Speedometer Grid ── */}
      <div className="p-3.5 space-y-3">
        {/* Speedometer & Live Stats */}
        <div className="grid grid-cols-12 gap-2.5">
          {/* Speed Indicator */}
          <div className="col-span-5 p-2.5 rounded-xl bg-slate-800/90 border border-slate-700/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
              <span>Live Speed</span>
              <Gauge className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="my-1 text-center">
              <span className={`text-2xl font-black font-mono tracking-tight ${
                isBlocked ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {train.speedKmph}
              </span>
              <span className="text-[11px] text-slate-400 ml-1 font-semibold">km/h</span>
            </div>
            <div className="w-full bg-slate-700/60 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isBlocked ? 'bg-red-500 w-0' : 'bg-gradient-to-r from-blue-500 to-emerald-400'
                }`}
                style={{ width: isBlocked ? '0%' : `${Math.min(100, (train.speedKmph / 130) * 100)}%` }}
              />
            </div>
          </div>

          {/* Location & Station Stats */}
          <div className="col-span-7 p-2.5 rounded-xl bg-slate-800/90 border border-slate-700/60 space-y-1.5 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">Current Position</span>
              <span className="font-bold text-white truncate block text-[11px]">
                {train.nearestStation}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-700/50">
              <span className="text-slate-400">GPS Coord</span>
              <span className="font-mono text-slate-200 text-[10px]">
                {train.currentLat.toFixed(4)}, {train.currentLng.toFixed(4)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Destination</span>
              <span className="font-semibold text-blue-300 text-[11px] truncate max-w-[110px]">
                {train.destination} ({train.eta.split(' ')[0]})
              </span>
            </div>
          </div>
        </div>

        {/* Assigned Section & Route */}
        <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs flex items-center justify-between">
          <div className="min-w-0 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400 shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 block font-semibold">Assigned Track Segment</span>
              <span className="font-bold text-slate-200 truncate block text-[11px]">
                {trackSegment ? trackSegment.name : train.assignedTrack}
              </span>
            </div>
          </div>

          {trackSegment && onSelectTrack && (
            <button
              onClick={() => onSelectTrack(trackSegment)}
              className="text-[10px] font-bold text-blue-400 hover:text-blue-300 underline shrink-0 cursor-pointer"
            >
              Inspect Section →
            </button>
          )}
        </div>

        {/* ── Control Action Buttons ── */}
        <div className="space-y-2 pt-1">
          {/* Main Block / Unblock Toggle Button */}
          <button
            onClick={() => onToggleBlock(train.trainNo)}
            className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
              isBlocked
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30 ring-2 ring-emerald-400/40'
                : 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/30 ring-2 ring-red-400/40'
            }`}
          >
            {isBlocked ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>UNBLOCK TRAIN &amp; RESUME RUN</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                <span>EMERGENCY BLOCK / HOLD AT SIGNAL</span>
              </>
            )}
          </button>

          {/* Delay Simulator Controls */}
          {onSimulateDelay && !isBlocked && (
            <div className="flex items-center gap-1.5 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/60 text-xs">
              <Radio className="w-3.5 h-3.5 text-amber-400 ml-1 shrink-0" />
              <span className="text-[10px] font-bold text-slate-300 shrink-0">Inject Delay:</span>
              <select
                value={delayInput}
                onChange={(e) => setDelayInput(Number(e.target.value))}
                className="flex-1 px-1.5 py-1 bg-slate-900 border border-slate-700 rounded text-[11px] font-semibold text-slate-200 focus:outline-none"
              >
                <option value={10}>+10 min delay</option>
                <option value={15}>+15 min delay</option>
                <option value={30}>+30 min delay</option>
                <option value={45}>+45 min delay</option>
              </select>
              <button
                onClick={() => onSimulateDelay(train.trainNo, delayInput)}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded text-[10px] transition-colors cursor-pointer shrink-0"
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
