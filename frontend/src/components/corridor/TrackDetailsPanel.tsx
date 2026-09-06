import React, { useState } from 'react';
import {
  TrackSegment,
  LiveTrain,
  RailwayStation,
  CR_STATIONS
} from './RailwayMapData';
import {
  TrainTrack,
  Train,
  AlertTriangle,
  Clock,
  Zap,
  Activity,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  MapPin,
  CheckCircle2,
  Sliders,
  Radio,
  Cpu,
  Navigation,
  Play,
  Gauge
} from 'lucide-react';

interface TrackDetailsPanelProps {
  selectedTrack: TrackSegment;
  activeTrainsOnTrack: LiveTrain[];
  onGoToOptimization: () => void;
  onSimulateDelay?: (trainNo: string, delayMins: number) => void;
  onTrackTrain?: (train: LiveTrain) => void;
  onToggleBlockTrain?: (trainNo: string) => void;
  trackedTrainId?: string;
}

export const TrackDetailsPanel: React.FC<TrackDetailsPanelProps> = ({
  selectedTrack,
  activeTrainsOnTrack,
  onGoToOptimization,
  onSimulateDelay,
  onTrackTrain,
  onToggleBlockTrain,
  trackedTrainId
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TRAINS' | 'BLOCKS' | 'AI_INSIGHT'>('OVERVIEW');
  const [simDelayInput, setSimDelayInput] = useState<number>(15);
  const [selectedTrainForSim, setSelectedTrainForSim] = useState<string>(
    activeTrainsOnTrack[0]?.trainNo || '22225'
  );

  const isCritical = selectedTrack.status === 'SAFETY_CRITICAL';
  const hasBlockedTrain = activeTrainsOnTrack.some((t) => t.isBlocked || t.status === 'HELD_AT_SIGNAL');
  const isBlocked = selectedTrack.status === 'BLOCKED' || hasBlockedTrain;

  // Find stations along this track
  const startStn = CR_STATIONS.find((s) => s.code === selectedTrack.startStation);
  const endStn = CR_STATIONS.find((s) => s.code === selectedTrack.endStation);

  return (
    <div className="w-full h-full bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between overflow-hidden">
      {/* ── 1. Track Header & Status ── */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/80">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                  hasBlockedTrain
                    ? 'bg-red-100 text-red-800 border border-red-300 animate-pulse'
                    : isCritical
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : isBlocked
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}
              >
                {hasBlockedTrain
                  ? '🛑 TRAIN HELD AT SIGNAL'
                  : isCritical
                  ? '⚠️ SAFETY CRITICAL'
                  : isBlocked
                  ? '🚧 ACTIVE / SHADOW BLOCK'
                  : '✓ NORMAL OPERATIONS'}
              </span>
              <span className="text-xs font-mono text-slate-500 font-bold">
                {selectedTrack.sectionCode}
              </span>
            </div>

            <h3 className="text-sm font-bold text-slate-900 leading-tight">
              {selectedTrack.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedTrack.trackName} • Central Railway Mumbai Div
            </p>
          </div>

          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
            <TrainTrack className="w-5 h-5" />
          </div>
        </div>

        {/* Quick Navigation Tabs */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 mt-3 text-xs">
          {[
            { id: 'OVERVIEW', label: 'Specs & Stations' },
            { id: 'TRAINS', label: `Live Trains (${activeTrainsOnTrack.length})` },
            { id: 'BLOCKS', label: 'Blocks & Alerts' },
            { id: 'AI_INSIGHT', label: '🤖 AI Conflict' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-1.5 px-2 rounded font-semibold text-[11px] transition-colors cursor-pointer text-center truncate ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── 2. Tab Content Body ── */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {/* TAB A: OVERVIEW & SPECS */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-3.5">
            {/* Engineering Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-500 font-semibold block">Track Length</span>
                <span className="font-bold text-slate-900 text-sm">{selectedTrack.lengthKm} KM</span>
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-500 font-semibold block">Max Speed</span>
                <span className="font-bold text-slate-900 text-sm">
                  {selectedTrack.speedLimitKmph} km/h
                  {selectedTrack.imposedSpeedLimit && (
                    <span className="text-red-600 text-xs ml-1 font-bold">
                      (Restr. {selectedTrack.imposedSpeedLimit})
                    </span>
                  )}
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-500 font-semibold block">Gradient Profile</span>
                <span className="font-bold text-slate-900 text-xs truncate">{selectedTrack.gradient}</span>
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-500 font-semibold block">Tracks &amp; Traction</span>
                <span className="font-bold text-slate-900 text-xs">
                  {selectedTrack.linesCount} Lines • {selectedTrack.traction.split(' ')[0]}
                </span>
              </div>
            </div>

            {/* Station Path Corridor */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Corridor Boundary Stations</span>
                <span className="text-[10px] text-slate-500 font-mono">Central Railway</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs pt-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  <span>{startStn?.name || selectedTrack.startStation}</span>
                  <span className="text-[10px] text-slate-400 font-mono">(KM {startStn?.km ?? 0})</span>
                </div>

                <span className="text-slate-400 text-xs font-mono">━━━━►</span>

                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <span>{endStn?.name || selectedTrack.endStation}</span>
                  <span className="text-[10px] text-slate-400 font-mono">(KM {endStn?.km ?? 0})</span>
                </div>
              </div>
            </div>

            {/* Safety Warning if Critical */}
            {selectedTrack.safetyAlert && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-950 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-red-900">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{selectedTrack.safetyAlert.issue}</span>
                </div>
                <p className="text-[11px] text-red-800 leading-snug">
                  {selectedTrack.safetyAlert.details}
                </p>
                <div className="text-[10px] font-mono text-red-700 pt-1 border-t border-red-200">
                  Telemetry: {selectedTrack.safetyAlert.sensorReading}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB B: LIVE TRAINS ON THIS TRACK */}
        {activeTab === 'TRAINS' && (
          <div className="space-y-3">
            {activeTrainsOnTrack.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-lg border border-slate-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-800">Clear Block Section</p>
                <p className="text-[11px] text-slate-500">No active trains currently on this track segment.</p>
              </div>
            ) : (
              activeTrainsOnTrack.map((train) => {
                const isBlocked = train.isBlocked || train.status === 'HELD_AT_SIGNAL';
                const isDelayed = train.delayMinutes > 5;
                const isTracked = trackedTrainId === train.id;

                return (
                  <div
                    key={train.id}
                    className={`p-3 rounded-lg space-y-2.5 transition-all border ${
                      isBlocked
                        ? 'bg-red-50/60 border-red-300 shadow-xs'
                        : isTracked
                        ? 'bg-blue-50/70 border-blue-300'
                        : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900">
                          #{train.trainNo} {train.trainName}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isBlocked
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : isDelayed
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {isBlocked
                          ? '🚨 HELD AT SIGNAL'
                          : isDelayed
                          ? `+${train.delayMinutes}m DELAY`
                          : 'ON TIME'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Location</span>
                        <span className="font-semibold text-slate-800">{train.nearestStation}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Current Speed</span>
                        <span className={`font-semibold ${isBlocked ? 'text-red-600 font-bold' : 'text-slate-800'}`}>
                          {train.speedKmph} km/h ({train.direction})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Destination ETA</span>
                        <span className="font-semibold text-slate-800">{train.eta}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Rake Type</span>
                        <span className="font-semibold text-slate-800 truncate block">{train.rakeType.split(' ')[0]}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60">
                      {onTrackTrain && (
                        <button
                          onClick={() => onTrackTrain(train)}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            isTracked
                              ? 'bg-blue-600 text-white'
                              : 'bg-white hover:bg-blue-50 text-blue-700 border border-blue-200'
                          }`}
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>{isTracked ? 'Tracking Active' : 'Track on Map'}</span>
                        </button>
                      )}

                      {onToggleBlockTrain && (
                        <button
                          onClick={() => onToggleBlockTrain(train.trainNo)}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            isBlocked
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-white hover:bg-red-50 text-red-700 border border-red-200'
                          }`}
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
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Simulated Delay Tool */}
            {onSimulateDelay && (
              <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-blue-600" />
                    <span>COA Delay Simulator</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Test Headway Impact</span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedTrainForSim}
                    onChange={(e) => setSelectedTrainForSim(e.target.value)}
                    className="flex-1 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-800 font-semibold"
                  >
                    {activeTrainsOnTrack.map((t) => (
                      <option key={t.trainNo} value={t.trainNo}>
                        #{t.trainNo} {t.trainName}
                      </option>
                    ))}
                    <option value="22225">#22225 Vande Bharat</option>
                    <option value="11019">#11019 Konark Express</option>
                  </select>

                  <select
                    value={simDelayInput}
                    onChange={(e) => setSimDelayInput(Number(e.target.value))}
                    className="w-24 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-800 font-semibold"
                  >
                    <option value={10}>+10 min</option>
                    <option value={15}>+15 min</option>
                    <option value={30}>+30 min</option>
                    <option value={45}>+45 min</option>
                  </select>

                  <button
                    onClick={() => onSimulateDelay(selectedTrainForSim, simDelayInput)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-xs transition-colors cursor-pointer shrink-0"
                  >
                    Inject
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB C: BLOCKS & SAFETY ALERTS */}
        {activeTab === 'BLOCKS' && (
          <div className="space-y-3">
            {hasBlockedTrain && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg space-y-1.5 text-xs text-red-950">
                <div className="flex items-center gap-2 font-bold text-red-900">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span>EMERGENCY SECTION HOLD ACTIVE</span>
                </div>
                <p className="text-[11px] text-red-800 leading-snug">
                  One or more trains on this track segment are currently held at signal. Automatic route locking and block protection initiated.
                </p>
              </div>
            )}

            {selectedTrack.activeBlock ? (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-950 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>{selectedTrack.activeBlock.type} Block</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                    {selectedTrack.activeBlock.status}
                  </span>
                </div>

                <div className="space-y-1 text-[11px] text-amber-900">
                  <p><strong>Scheduled Window:</strong> {selectedTrack.activeBlock.timeWindow} ({selectedTrack.activeBlock.durationHrs} hrs)</p>
                  <p><strong>Department:</strong> {selectedTrack.activeBlock.department}</p>
                  <p><strong>Assigned Gang &amp; Machine:</strong> {selectedTrack.activeBlock.assignedGang}</p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 text-center">
                No scheduled maintenance block active right now on this track.
              </div>
            )}

            {selectedTrack.safetyAlert && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg space-y-2 text-xs text-red-950">
                <div className="flex items-center gap-2 font-bold text-red-900">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span>{selectedTrack.safetyAlert.issue}</span>
                </div>
                <p className="text-[11px] text-red-800 leading-snug">
                  {selectedTrack.safetyAlert.details}
                </p>
                <div className="p-2 bg-white rounded border border-red-200 text-[10px] font-mono text-red-900">
                  {selectedTrack.safetyAlert.sensorReading}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB D: AI CONFLICT ANALYSIS & RECOMMENDATIONS */}
        {activeTab === 'AI_INSIGHT' && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-lg space-y-2.5 text-purple-950">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-purple-900">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>AI Conflict Analysis</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-purple-800 border border-purple-200">
                  {hasBlockedTrain
                    ? 'SIGNAL HOLD ACTIVE'
                    : selectedTrack.aiConflictAnalysis.hasConflict
                    ? 'CONFLICT DETECTED'
                    : 'CONFLICT FREE'}
                </span>
              </div>

              {hasBlockedTrain ? (
                <div className="p-2 bg-white rounded border border-purple-100 text-[11px] text-purple-900 space-y-1">
                  <p><strong>Signal Hold Impact:</strong> Train held at signal. Estimated ripple delay +25 mins on section headway.</p>
                  <p><strong>Recommended Divert:</strong> Route subsequent EMU / Mail traffic through reversible loop line.</p>
                </div>
              ) : selectedTrack.aiConflictAnalysis.hasConflict ? (
                <div className="p-2 bg-white rounded border border-purple-100 text-[11px] text-purple-900 space-y-1">
                  <p><strong>Clashing Traffic:</strong> {selectedTrack.aiConflictAnalysis.clashingTrain}</p>
                  <p><strong>Estimated Headway Delay:</strong> +{selectedTrack.aiConflictAnalysis.delayImpactMins} mins if unscheduled</p>
                </div>
              ) : null}

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-purple-700 mb-1">
                  AI Recommended Action
                </p>
                <p className="text-[11px] font-semibold text-purple-950 leading-relaxed bg-white/80 p-2.5 rounded border border-purple-100">
                  "{hasBlockedTrain
                    ? `Priority Signal Hold: Divert following suburban locals via loop line crossover at nearest junction.`
                    : selectedTrack.aiConflictAnalysis.recommendation}"
                </p>
              </div>

              <div className="text-[10px] text-purple-800 pt-1 border-t border-purple-200">
                <strong>Alternative Routing:</strong> {selectedTrack.aiConflictAnalysis.alternativeRoute}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 3. Footer Action Strip ── */}
      <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between gap-2">
        <button
          onClick={onGoToOptimization}
          className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Dispatch to Block Planning</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
