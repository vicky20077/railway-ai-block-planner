import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CR_STATIONS,
  CR_TRACK_SEGMENTS,
  TrackSegment,
  LiveTrain,
  RailwayStation
} from './RailwayMapData';
import { TrainTrackingHud } from './TrainTrackingHud';
import {
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Navigation,
  Play,
  Pause,
  Compass,
  Train,
  AlertTriangle,
  Radio,
  Search,
  Crosshair
} from 'lucide-react';

interface RailwayLeafletMapProps {
  selectedTrackId: string;
  onSelectTrack: (track: TrackSegment) => void;
  filterMode: 'ALL' | 'BLOCKED' | 'CRITICAL' | 'TRAINS' | 'GHAT';
  simulatedDelayTrain?: string;
  simulatedDelayMins?: number;
  liveTrains: LiveTrain[];
  setLiveTrains: React.Dispatch<React.SetStateAction<LiveTrain[]>>;
  trackedTrainId?: string;
  onTrackTrain: (train: LiveTrain | null) => void;
  onToggleBlockTrain: (trainNo: string) => void;
  onOpenSearch: () => void;
  onSimulateDelay?: (trainNo: string, delayMins: number) => void;
}

export const RailwayLeafletMap: React.FC<RailwayLeafletMapProps> = ({
  selectedTrackId,
  onSelectTrack,
  filterMode,
  simulatedDelayTrain,
  simulatedDelayMins,
  liveTrains,
  setLiveTrains,
  trackedTrainId,
  onTrackTrain,
  onToggleBlockTrain,
  onOpenSearch,
  onSimulateDelay
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const trackLayersRef = useRef<{ [key: string]: { polyline: L.Polyline; glow?: L.Polyline } }>({});
  const trainMarkersRef = useRef<{ [key: string]: L.Marker }>({});
  const stationMarkersRef = useRef<{ [key: string]: L.Marker }>({});
  const activeRoutePathRef = useRef<L.Polyline | null>(null);

  const [isPlayingMotion, setIsPlayingMotion] = useState(true);
  const [mapTheme, setMapTheme] = useState<'VOYAGER' | 'OSM' | 'DARK'>('VOYAGER');
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Active tracked train object
  const trackedTrain = liveTrains.find((t) => t.id === trackedTrainId);
  const trackedTrackSegment = trackedTrain
    ? CR_TRACK_SEGMENTS.find((s) => s.id === trackedTrain.trackSegmentId)
    : undefined;

  /* ── 1. Initialize Map on Mount ── */
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Centered around Kalyan-Thane corridor
    const map = L.map(mapContainerRef.current, {
      center: [19.08, 73.08],
      zoom: 10,
      minZoom: 8,
      maxZoom: 16,
      zoomControl: false,
      attributionControl: false
    });

    const tileUrls = {
      VOYAGER: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      OSM: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      DARK: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    };

    const tileLayer = L.tileLayer(tileUrls[mapTheme], {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(map);

    tileLayerRef.current = tileLayer;
    mapInstanceRef.current = map;

    // Add scale bar
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  /* ── 2. Update Map Theme Tiles ── */
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const tileUrls = {
      VOYAGER: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      OSM: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      DARK: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    };
    tileLayerRef.current.setUrl(tileUrls[mapTheme]);
  }, [mapTheme]);

  /* ── 3. Render Railway Track Polylines ── */
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old tracks
    Object.values(trackLayersRef.current).forEach(({ polyline, glow }) => {
      polyline.remove();
      if (glow) glow.remove();
    });
    trackLayersRef.current = {};

    CR_TRACK_SEGMENTS.forEach((segment) => {
      // Check filter
      if (filterMode === 'BLOCKED' && segment.status !== 'BLOCKED') return;
      if (filterMode === 'CRITICAL' && segment.status !== 'SAFETY_CRITICAL') return;
      if (filterMode === 'GHAT' && segment.sectionCode !== 'KJT-LON') return;

      const isSelected = segment.id === selectedTrackId;

      // Color scheme based on operational status
      let trackColor = '#2563EB'; // Blue (Normal)
      let dashArray: string | undefined = undefined;

      if (segment.status === 'SAFETY_CRITICAL') {
        trackColor = '#DC2626'; // Red (Critical)
      } else if (segment.status === 'BLOCKED') {
        trackColor = '#EA580C'; // Orange / Amber (Blocked)
        dashArray = '8, 6';
      }

      // Outer glow for selected or critical
      let glowLine: L.Polyline | undefined;
      if (isSelected) {
        glowLine = L.polyline(segment.coordinates, {
          color: '#38BDF8',
          weight: 12,
          opacity: 0.75,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);
      } else if (segment.status === 'SAFETY_CRITICAL') {
        glowLine = L.polyline(segment.coordinates, {
          color: '#F87171',
          weight: 8,
          opacity: 0.4,
          lineCap: 'round'
        }).addTo(map);
      }

      // Main Railway Line
      const polyline = L.polyline(segment.coordinates, {
        color: trackColor,
        weight: isSelected ? 6 : segment.status === 'SAFETY_CRITICAL' ? 5 : 4,
        opacity: 0.95,
        dashArray: dashArray,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      // Tooltip with railway track metadata
      polyline.bindTooltip(
        `<div style="font-family: Inter, sans-serif; font-size: 11px; padding: 2px 4px;">
          <div style="font-weight: 800; color: #0F172A;">${segment.name}</div>
          <div style="font-size: 10px; color: #64748B;">Speed: ${segment.speedLimitKmph} km/h ${segment.imposedSpeedLimit ? `(Restricted ${segment.imposedSpeedLimit} km/h)` : ''}</div>
          <div style="font-size: 10px; font-weight: 700; color: ${trackColor}; margin-top: 2px;">
            ${segment.status === 'SAFETY_CRITICAL' ? '⚠️ SAFETY CRITICAL INTERVENTION REQUIRED' : segment.status === 'BLOCKED' ? '🚧 MAINTENANCE BLOCK ACTIVE' : '✓ NORMAL OPERATIONS'}
          </div>
        </div>`,
        { sticky: true, className: 'railway-leaflet-tooltip' }
      );

      // Click handler
      polyline.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectTrack(segment);
      });

      trackLayersRef.current[segment.id] = { polyline, glow: glowLine };
    });
  }, [selectedTrackId, filterMode]);

  /* ── 4. Render Railway Stations ── */
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old station markers
    Object.values(stationMarkersRef.current).forEach((marker) => marker.remove());
    stationMarkersRef.current = {};

    CR_STATIONS.forEach((stn) => {
      const isHub = stn.type === 'TERMINUS' || stn.type === 'JUNCTION';
      const isGhat = stn.type === 'GHAT_POST';

      const iconHtml = `
        <div style="
          display: flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          transform: translate(-50%, -50%);
        ">
          <div style="
            width: ${isHub ? '14px' : isGhat ? '12px' : '10px'};
            height: ${isHub ? '14px' : isGhat ? '12px' : '10px'};
            border-radius: 50%;
            background: ${isHub ? '#1E293B' : isGhat ? '#9333EA' : '#475569'};
            border: 2px solid #FFFFFF;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          "></div>
          <span style="
            font-family: Inter, sans-serif;
            font-size: 10px;
            font-weight: 800;
            color: #0F172A;
            background: rgba(255, 255, 255, 0.92);
            padding: 1px 4px;
            border-radius: 4px;
            border: 1px solid #CBD5E1;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
            white-space: nowrap;
          ">
            ${stn.code}
          </span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'station-div-icon',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const marker = L.marker([stn.lat, stn.lng], { icon: customIcon }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; padding: 4px;">
          <div style="font-weight: 800; font-size: 13px; color: #0F172A;">${stn.name} (${stn.code})</div>
          <div style="font-size: 11px; color: #64748B; margin-top: 2px;">KM ${stn.km} • ${stn.description}</div>
          <div style="font-size: 10px; font-weight: 700; color: #2563EB; margin-top: 4px;">Central Railway Mumbai Division</div>
        </div>
      `);

      stationMarkersRef.current[stn.code] = marker;
    });
  }, []);

  /* ── 5. Live Moving Train Animation Loop ── */
  useEffect(() => {
    if (!isPlayingMotion) return;

    const interval = setInterval(() => {
      setLiveTrains((prevTrains) =>
        prevTrains.map((train) => {
          // If train is blocked, halt position advancement and keep speed 0
          if (train.isBlocked || train.status === 'HELD_AT_SIGNAL') {
            return {
              ...train,
              speedKmph: 0,
              status: 'HELD_AT_SIGNAL'
            };
          }

          const path = train.pathCoordinates;
          if (path.length < 2) return train;

          // Next position step
          const currentIdx = train.currentPathIndex;
          const nextIdx = (currentIdx + 1) % path.length;
          const [nextLat, nextLng] = path[nextIdx];

          // Compute simulated delay override if active
          let finalDelay = train.delayMinutes;
          if (simulatedDelayTrain === train.trainNo && simulatedDelayMins !== undefined) {
            finalDelay = simulatedDelayMins;
          }

          return {
            ...train,
            currentLat: nextLat,
            currentLng: nextLng,
            currentPathIndex: nextIdx,
            speedKmph: train.baseSpeedKmph || 80,
            delayMinutes: finalDelay,
            status: finalDelay > 5 ? 'DELAYED' : 'ON_TIME'
          };
        })
      );
    }, 2800);

    return () => clearInterval(interval);
  }, [isPlayingMotion, simulatedDelayTrain, simulatedDelayMins, setLiveTrains]);

  /* ── 6. Render Actively Tracked Train Route Highlight ── */
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (activeRoutePathRef.current) {
      activeRoutePathRef.current.remove();
      activeRoutePathRef.current = null;
    }

    if (trackedTrain && trackedTrain.pathCoordinates.length > 1) {
      const isBlocked = trackedTrain.isBlocked || trackedTrain.status === 'HELD_AT_SIGNAL';
      const routePath = L.polyline(trackedTrain.pathCoordinates, {
        color: isBlocked ? '#EF4444' : '#38BDF8',
        weight: 5,
        opacity: 0.85,
        dashArray: isBlocked ? '6, 6' : '10, 8',
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      activeRoutePathRef.current = routePath;
    }
  }, [trackedTrain?.id, trackedTrain?.isBlocked]);

  /* ── 7. Update Live Train Markers on Map ── */
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove obsolete markers
    Object.keys(trainMarkersRef.current).forEach((trainId) => {
      if (!liveTrains.find((t) => t.id === trainId)) {
        trainMarkersRef.current[trainId].remove();
        delete trainMarkersRef.current[trainId];
      }
    });

    liveTrains.forEach((train) => {
      const isTracked = train.id === trackedTrainId;
      const isBlocked = train.isBlocked || train.status === 'HELD_AT_SIGNAL';
      const isDelayed = train.delayMinutes > 5;
      const isVandeBharat = train.type === 'VANDE_BHARAT';

      const iconHtml = `
        <div style="
          position: relative;
          display: flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          transform: translate(-50%, -50%);
          z-index: ${isTracked ? '100' : '10'};
        ">
          <!-- Tracking Radar / Spotlight Ring if tracked -->
          ${
            isTracked
              ? `
              <div style="
                position: absolute;
                left: -12px;
                top: -12px;
                width: 46px;
                height: 46px;
                border-radius: 50%;
                border: 2px solid ${isBlocked ? '#EF4444' : '#38BDF8'};
                background: ${isBlocked ? 'rgba(239, 68, 68, 0.25)' : 'rgba(56, 189, 248, 0.25)'};
                animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
                pointer-events: none;
              "></div>
              <div style="
                position: absolute;
                left: -6px;
                top: -6px;
                width: 34px;
                height: 34px;
                border-radius: 50%;
                border: 2px dashed ${isBlocked ? '#DC2626' : '#0284C7'};
                animation: spin 6s linear infinite;
                pointer-events: none;
              "></div>
            `
              : `
              <!-- Standard Pulse animation ring -->
              <div style="
                position: absolute;
                left: -4px;
                top: -4px;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                background: ${isBlocked ? 'rgba(220, 38, 38, 0.4)' : isDelayed ? 'rgba(217, 119, 6, 0.35)' : 'rgba(37, 99, 235, 0.35)'};
                animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
              "></div>
            `
          }

          <!-- Train Avatar -->
          <div style="
            position: relative;
            z-index: 10;
            width: ${isTracked ? '26px' : '22px'};
            height: ${isTracked ? '26px' : '22px'};
            border-radius: 8px;
            background: ${isBlocked ? '#DC2626' : isVandeBharat ? '#1E3A8A' : isDelayed ? '#D97706' : '#059669'};
            color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${isTracked ? '13px' : '11px'};
            font-weight: 900;
            box-shadow: 0 3px 8px rgba(0,0,0,0.5);
            border: 2px solid ${isTracked ? '#38BDF8' : '#FFFFFF'};
          ">
            ${isBlocked ? '🛑' : isVandeBharat ? '🚄' : '🚆'}
          </div>

          <!-- Train Label Box -->
          <div style="
            position: relative;
            z-index: 10;
            background: ${isTracked ? '#0284C7' : '#0F172A'};
            color: #FFFFFF;
            font-family: Inter, sans-serif;
            font-size: 10px;
            font-weight: 800;
            padding: ${isTracked ? '3px 8px' : '2px 6px'};
            border-radius: 6px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.4);
            border: 1px solid ${isTracked ? '#7DD3FC' : 'rgba(255,255,255,0.2)'};
            white-space: nowrap;
          ">
            <span>#${train.trainNo}</span>
            <span style="font-size: 9px; color: ${isBlocked ? '#FCA5A5' : isDelayed ? '#FCD34D' : '#34D399'}; margin-left: 4px;">
              ${isBlocked ? '🛑 HELD' : isDelayed ? `+${train.delayMinutes}m` : 'ON TIME'}
            </span>
          </div>
        </div>
      `;

      const trainIcon = L.divIcon({
        html: iconHtml,
        className: 'train-div-icon',
        iconSize: [140, 34],
        iconAnchor: [15, 17]
      });

      if (trainMarkersRef.current[train.id]) {
        trainMarkersRef.current[train.id].setLatLng([train.currentLat, train.currentLng]);
        trainMarkersRef.current[train.id].setIcon(trainIcon);
      } else {
        const marker = L.marker([train.currentLat, train.currentLng], { icon: trainIcon }).addTo(map);

        marker.on('click', () => {
          onTrackTrain(train);
          const matchedTrack = CR_TRACK_SEGMENTS.find((s) => s.id === train.trackSegmentId);
          if (matchedTrack) onSelectTrack(matchedTrack);
        });

        trainMarkersRef.current[train.id] = marker;
      }
    });
  }, [liveTrains, trackedTrainId]);

  /* ── Map Navigation Helpers ── */
  const handleFitDivision = () => {
    mapInstanceRef.current?.setView([19.12, 73.12], 10, { animate: true });
  };

  const handleZoomGhat = () => {
    mapInstanceRef.current?.setView([18.83, 73.37], 12, { animate: true });
  };

  const handleZoomKalyanHub = () => {
    mapInstanceRef.current?.setView([19.2437, 73.1355], 13, { animate: true });
  };

  const handleZoomCsmtDadar = () => {
    mapInstanceRef.current?.setView([18.98, 72.84], 13, { animate: true });
  };

  const handleCenterOnTrackedTrain = () => {
    if (trackedTrain && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([trackedTrain.currentLat, trackedTrain.currentLng], 13, {
        duration: 1.2
      });
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-xl overflow-hidden shadow-inner border border-slate-200">
      {/* ── Leaflet DOM Mount ── */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* ── Top Floating Live Telemetry & Search Strip ── */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2 flex-wrap">
        {/* Search Train Button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold text-xs shadow-md transition-all cursor-pointer ring-2 ring-blue-400/30"
          title="Search trains to track or block (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search Train</span>
          <span className="text-[10px] bg-blue-500/60 px-1.5 py-0.2 rounded font-mono">
            Ctrl+K
          </span>
        </button>

        {/* Live Stream Telemetry Pill */}
        <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-xs font-semibold text-slate-800">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span>COA Headway Stream</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-600 font-mono text-[11px] font-bold">
            {liveTrains.length} Active Trains
          </span>
          {liveTrains.filter((t) => t.isBlocked).length > 0 && (
            <>
              <span className="text-slate-300">•</span>
              <span className="text-red-600 font-bold flex items-center gap-1">
                <span>🛑</span>
                <span>{liveTrains.filter((t) => t.isBlocked).length} Held</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* ── Active Train Tracking HUD Overlay ── */}
      {trackedTrain && (
        <TrainTrackingHud
          train={trackedTrain}
          trackSegment={trackedTrackSegment}
          onClose={() => onTrackTrain(null)}
          onCenter={handleCenterOnTrackedTrain}
          onToggleBlock={onToggleBlockTrain}
          onSimulateDelay={onSimulateDelay}
          onSelectTrack={onSelectTrack}
        />
      )}

      {/* ── Top Right Map Layer & Presets Controls ── */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1 rounded-lg border border-slate-200 shadow-sm text-xs">
        <button
          onClick={handleFitDivision}
          title="Fit Mumbai Division (CSMT – Lonavla & Kasara)"
          className="px-2.5 py-1 rounded font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          All Division
        </button>
        <button
          onClick={handleZoomGhat}
          title="Focus on Bhor Ghat 1:37 Mountain Incline (Karjat–Lonavla)"
          className="px-2.5 py-1 rounded font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          ⛰️ Bhor Ghat
        </button>
        <button
          onClick={handleZoomKalyanHub}
          title="Focus on Kalyan Junction bifurcation hub"
          className="px-2.5 py-1 rounded font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          Kalyan Hub
        </button>
        <button
          onClick={handleZoomCsmtDadar}
          title="Focus on CSMT – Dadar 4-track suburban fast corridor"
          className="px-2.5 py-1 rounded font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          CSMT–Dadar
        </button>

        <div className="w-[1px] h-4 bg-slate-200 mx-1" />

        {/* Map style switcher */}
        <select
          value={mapTheme}
          onChange={(e) => setMapTheme(e.target.value as any)}
          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
        >
          <option value="VOYAGER">Map: Clean Voyager</option>
          <option value="OSM">Map: OpenStreetMap</option>
          <option value="DARK">Map: Night Control Room</option>
        </select>
      </div>

      {/* ── Bottom Left Interactive Legend ── */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md p-3 rounded-lg border border-slate-200 shadow-sm text-xs space-y-1.5 min-w-[200px]">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
          Railway Track Status Legend
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-1.5 rounded-full bg-red-600"></span>
          <span className="font-semibold text-slate-800">Safety-Critical Track</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-1.5 rounded-full bg-amber-600 border border-amber-800 border-dashed"></span>
          <span className="font-semibold text-slate-800">Blocked / Shadow Window</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-1.5 rounded-full bg-blue-600"></span>
          <span className="font-semibold text-slate-800">Normal Active Track</span>
        </div>
        <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs">🚆</span>
          <span className="font-semibold text-slate-800">Live GPS Train (Moving)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs">🛑</span>
          <span className="font-semibold text-red-600">Held at Signal / Blocked</span>
        </div>
      </div>

      {/* ── Bottom Right Motion Control & Zoom Buttons ── */}
      <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5">
        {trackedTrain && (
          <button
            onClick={handleCenterOnTrackedTrain}
            className="p-2 rounded-lg bg-blue-600 text-white shadow-md hover:bg-blue-700 transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            title="Re-center camera on tracked train"
          >
            <Crosshair className="w-4 h-4" />
            <span>Center Train</span>
          </button>
        )}

        <button
          onClick={() => setIsPlayingMotion(!isPlayingMotion)}
          className={`p-2 rounded-lg bg-white border border-slate-200 shadow-sm text-slate-800 hover:bg-slate-50 transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
            isPlayingMotion ? 'text-emerald-700' : 'text-slate-500'
          }`}
          title={isPlayingMotion ? 'Pause live train motion' : 'Resume live train motion'}
        >
          {isPlayingMotion ? <Pause className="w-4 h-4 text-emerald-600" /> : <Play className="w-4 h-4 text-slate-600" />}
          <span>{isPlayingMotion ? 'Live Motion' : 'Paused'}</span>
        </button>

        <div className="flex flex-col bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <button
            onClick={() => mapInstanceRef.current?.zoomIn()}
            className="p-2 hover:bg-slate-100 text-slate-700 transition-colors border-b border-slate-100 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => mapInstanceRef.current?.zoomOut()}
            className="p-2 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
