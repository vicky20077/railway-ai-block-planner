import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LiveTrain,
  TrackSegment
} from './RailwayMapData';
import {
  Search,
  Train,
  ShieldAlert,
  Navigation,
  Play,
  X,
  MapPin,
  Clock,
  Gauge,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowRight,
  Filter
} from 'lucide-react';

interface TrainSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  trains: LiveTrain[];
  tracks: TrackSegment[];
  onTrackTrain: (train: LiveTrain) => void;
  onToggleBlockTrain: (trainNo: string) => void;
  onSelectTrack: (track: TrackSegment) => void;
  currentTrackedTrainId?: string;
}

export const TrainSearchModal: React.FC<TrainSearchModalProps> = ({
  isOpen,
  onClose,
  trains,
  tracks,
  onTrackTrain,
  onToggleBlockTrain,
  onSelectTrack,
  currentTrackedTrainId
}) => {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'EXPRESS' | 'SUBURBAN' | 'FREIGHT' | 'BLOCKED'>('ALL');
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filtered train list
  const filteredTrains = useMemo(() => {
    return trains.filter((train) => {
      // Type filter
      if (filterType === 'BLOCKED') {
        const isBlocked = train.isBlocked || train.status === 'HELD_AT_SIGNAL';
        if (!isBlocked) return false;
      } else if (filterType === 'EXPRESS') {
        if (train.type !== 'VANDE_BHARAT' && train.type !== 'MAIL_EXPRESS') return false;
      } else if (filterType === 'SUBURBAN') {
        if (train.type !== 'SUBURBAN_FAST' && train.type !== 'SUBURBAN_SLOW') return false;
      } else if (filterType === 'FREIGHT') {
        if (train.type !== 'FREIGHT') return false;
      }

      // Query search
      if (!query.trim()) return true;
      const q = query.toLowerCase().trim();

      const matchedTrack = tracks.find((t) => t.id === train.trackSegmentId);

      return (
        train.trainNo.toLowerCase().includes(q) ||
        train.trainName.toLowerCase().includes(q) ||
        train.origin.toLowerCase().includes(q) ||
        train.destination.toLowerCase().includes(q) ||
        train.nearestStation.toLowerCase().includes(q) ||
        train.assignedTrack.toLowerCase().includes(q) ||
        train.rakeType.toLowerCase().includes(q) ||
        (matchedTrack && matchedTrack.name.toLowerCase().includes(q))
      );
    });
  }, [trains, tracks, query, filterType]);

  const blockedCount = trains.filter((t) => t.isBlocked || t.status === 'HELD_AT_SIGNAL').length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── 1. Search Bar Header ── */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/90 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
                <Search className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-tight">
                  Track &amp; Block Train Search Hub
                </h3>
                <p className="text-[11px] text-slate-500">
                  Search live trains across Central Railway Mumbai Division to locate, track, or impose signal holds
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Input Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Train No. (e.g. 22225, 12123), Name (Vande Bharat, Deccan Queen), Station, or Section..."
              className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all shadow-2xs"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-0.5">
            {[
              { id: 'ALL', label: `All Trains (${trains.length})` },
              { id: 'EXPRESS', label: '🚄 Vande Bharat & Express' },
              { id: 'SUBURBAN', label: '⚡ Suburban EMU' },
              { id: 'FREIGHT', label: '📦 Freight Goods' },
              { id: 'BLOCKED', label: `🚨 Blocked / Held (${blockedCount})` }
            ].map((chip) => (
              <button
                key={chip.id}
                onClick={() => setFilterType(chip.id as any)}
                className={`px-3 py-1 rounded-lg font-semibold text-xs transition-colors shrink-0 cursor-pointer ${
                  filterType === chip.id
                    ? 'bg-blue-600 text-white font-bold shadow-2xs'
                    : 'bg-white text-slate-600 hover:bg-slate-200/80 border border-slate-200'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── 2. Results List Body ── */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-slate-100">
          {filteredTrains.length === 0 ? (
            <div className="py-12 text-center text-slate-500 space-y-2">
              <Train className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No trains found</p>
              <p className="text-xs text-slate-400">
                No active train matches "{query}". Try searching by train number (e.g. 22225), route, or clear filters.
              </p>
            </div>
          ) : (
            filteredTrains.map((train) => {
              const isBlocked = train.isBlocked || train.status === 'HELD_AT_SIGNAL';
              const isDelayed = train.delayMinutes > 5;
              const isVandeBharat = train.type === 'VANDE_BHARAT';
              const isFreight = train.type === 'FREIGHT';
              const isCurrentlyTracked = currentTrackedTrainId === train.id;
              const matchedTrack = tracks.find((t) => t.id === train.trackSegmentId);

              return (
                <div
                  key={train.id}
                  className={`pt-3 first:pt-0 rounded-xl p-3.5 transition-all border ${
                    isCurrentlyTracked
                      ? 'bg-blue-50/70 border-blue-300 shadow-xs'
                      : isBlocked
                      ? 'bg-red-50/50 border-red-200'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    {/* Train Info */}
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-xs shrink-0 ${
                        isBlocked
                          ? 'bg-red-600'
                          : isVandeBharat
                          ? 'bg-blue-600'
                          : isFreight
                          ? 'bg-amber-600'
                          : 'bg-emerald-600'
                      }`}>
                        <Train className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-slate-900">
                            #{train.trainNo} {train.trainName}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isBlocked
                              ? 'bg-red-100 text-red-800 border border-red-200'
                              : isDelayed
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}>
                            {isBlocked
                              ? '🚨 HELD AT SIGNAL'
                              : isDelayed
                              ? `+${train.delayMinutes}m DELAY`
                              : 'ON TIME'}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                            {train.direction} Line
                          </span>
                        </div>

                        {/* Route & Station Details */}
                        <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                          <span className="font-semibold text-slate-800">
                            {train.origin} ➔ {train.destination}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span>{train.nearestStation}</span>
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="flex items-center gap-1 font-mono text-slate-700">
                            <Gauge className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{train.speedKmph} km/h</span>
                          </span>
                        </div>

                        {/* Track Segment badge */}
                        {matchedTrack && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-0.5">
                            <Layers className="w-3 h-3 text-slate-400" />
                            <span>Track: <strong>{matchedTrack.name}</strong></span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      {/* Track on Map button */}
                      <button
                        onClick={() => {
                          onTrackTrain(train);
                          onClose();
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          isCurrentlyTracked
                            ? 'bg-blue-600 text-white shadow-blue-500/20'
                            : 'bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200'
                        }`}
                        title="Follow and track train on map with live telemetry HUD"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>{isCurrentlyTracked ? 'Tracking Active' : 'Track on Map'}</span>
                      </button>

                      {/* Block / Unblock Button */}
                      <button
                        onClick={() => onToggleBlockTrain(train.trainNo)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          isBlocked
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-red-50 text-red-700 hover:bg-red-600 hover:text-white border border-red-200'
                        }`}
                        title={isBlocked ? 'Release block and resume train run' : 'Emergency stop / hold train at nearest signal'}
                      >
                        {isBlocked ? (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Resume Run</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Block Train</span>
                          </>
                        )}
                      </button>

                      {/* Select Track Button */}
                      {matchedTrack && (
                        <button
                          onClick={() => {
                            onSelectTrack(matchedTrack);
                            onClose();
                          }}
                          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                          title="Inspect Track Section Details"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ── 3. Footer Shortcut Tip ── */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 text-[10px] font-bold">
              ESC
            </span>
            <span>to close search</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Real-Time Central Railway Mumbai Division Feed
          </span>
        </div>
      </div>
    </div>
  );
};
