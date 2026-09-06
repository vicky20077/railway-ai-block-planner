export interface RailwayStation {
  code: string;
  name: string;
  lat: number;
  lng: number;
  km: number;
  type: 'TERMINUS' | 'JUNCTION' | 'STATION' | 'GHAT_POST';
  description: string;
}

export interface TrackSegment {
  id: string;
  name: string;
  sectionCode: string;
  startStation: string;
  endStation: string;
  trackName: string;
  status: 'NORMAL' | 'BLOCKED' | 'SAFETY_CRITICAL' | 'RESTRICTED';
  speedLimitKmph: number;
  imposedSpeedLimit?: number;
  lengthKm: number;
  gradient: string;
  linesCount: number;
  traction: string;
  coordinates: [number, number][];
  activeBlock?: {
    blockId: string;
    type: 'Power' | 'Traffic' | 'Integrated Joint';
    timeWindow: string;
    durationHrs: number;
    status: 'SANCTIONED' | 'PENDING' | 'IN_PROGRESS';
    department: string;
    assignedGang: string;
  };
  safetyAlert?: {
    severity: 'CRITICAL' | 'WARNING';
    issue: string;
    details: string;
    sensorReading: string;
    sourceDept: string;
  };
  aiConflictAnalysis: {
    hasConflict: boolean;
    clashingTrain?: string;
    delayImpactMins: number;
    recommendation: string;
    alternativeRoute: string;
  };
}

export interface LiveTrain {
  id: string;
  trainNo: string;
  trainName: string;
  type: 'VANDE_BHARAT' | 'MAIL_EXPRESS' | 'SUBURBAN_FAST' | 'SUBURBAN_SLOW' | 'FREIGHT';
  origin: string;
  destination: string;
  direction: 'UP' | 'DOWN';
  currentLat: number;
  currentLng: number;
  nearestStation: string;
  locationKm: number;
  speedKmph: number;
  baseSpeedKmph?: number;
  delayMinutes: number;
  status: 'ON_TIME' | 'DELAYED' | 'HELD_AT_SIGNAL';
  eta: string;
  rakeType: string;
  trackSegmentId: string;
  assignedTrack: string;
  pathCoordinates: [number, number][];
  currentPathIndex: number;
  isBlocked?: boolean;
  blockReason?: string;
  blockedAt?: string;
}

/* ─── Real Station Coordinates (Central Railway Mumbai Division) ─── */
export const CR_STATIONS: RailwayStation[] = [
  { code: 'CSMT', name: 'CSMT Mumbai', lat: 18.9402, lng: 72.8356, km: 0.0, type: 'TERMINUS', description: 'Chhatrapati Shivaji Maharaj Terminus (CR Headquarters)' },
  { code: 'BY',   name: 'Byculla', lat: 18.9754, lng: 72.8337, km: 4.5, type: 'STATION', description: 'Central line 4-track mainline station' },
  { code: 'DDR',  name: 'Dadar Central', lat: 19.0182, lng: 72.8436, km: 9.0, type: 'JUNCTION', description: 'High-density interchange with Western Railway' },
  { code: 'CLA',  name: 'Kurla Junction', lat: 19.0657, lng: 72.8793, km: 15.2, type: 'JUNCTION', description: 'Harbour Line & Trombay Freight interchange' },
  { code: 'GC',   name: 'Ghatkopar', lat: 19.0863, lng: 72.9082, km: 19.8, type: 'STATION', description: 'Metro Line 1 interchange station' },
  { code: 'BND',  name: 'Bhandup', lat: 19.1442, lng: 72.9372, km: 27.0, type: 'STATION', description: 'Quadruple track suburban section' },
  { code: 'THN',  name: 'Thane', lat: 19.1860, lng: 72.9759, km: 34.0, type: 'JUNCTION', description: 'Trans-Harbour branch junction & terminus' },
  { code: 'DIVA', name: 'Diva Junction', lat: 19.1887, lng: 73.0425, km: 43.0, type: 'JUNCTION', description: 'Vasai Road & Roha junction' },
  { code: 'DI',   name: 'Dombivli', lat: 19.2183, lng: 73.0868, km: 48.0, type: 'STATION', description: 'Highest density suburban boarding hub' },
  { code: 'KYN',  name: 'Kalyan Junction', lat: 19.2437, lng: 73.1355, km: 54.0, type: 'JUNCTION', description: 'Major CR bifurcation: SE Karjat / NE Kasara' },
  { code: 'ABH',  name: 'Ambernath', lat: 19.2025, lng: 73.1920, km: 60.5, type: 'STATION', description: 'Suburban terminal & ordnance depot siding' },
  { code: 'BUD',  name: 'Badlapur', lat: 19.1555, lng: 73.2380, km: 68.0, type: 'STATION', description: 'Double line mainline section' },
  { code: 'NRL',  name: 'Neral Junction', lat: 19.0280, lng: 73.3180, km: 87.0, type: 'JUNCTION', description: 'Matheran Hill Railway interchange' },
  { code: 'KJT',  name: 'Karjat Junction', lat: 18.9102, lng: 73.3283, km: 100.0, type: 'JUNCTION', description: 'Bhor Ghat Base: Banker engine attachment yard' },
  { code: 'TKW',  name: 'Thakurvadi', lat: 18.8450, lng: 73.3650, km: 110.0, type: 'GHAT_POST', description: 'Bhor Ghat 1:37 catch siding & brake checkpoint' },
  { code: 'MHK',  name: 'Monkey Hill', lat: 18.8100, lng: 73.3750, km: 117.0, type: 'GHAT_POST', description: 'Ghat emergency siding & banker detachment' },
  { code: 'KND',  name: 'Khandala', lat: 18.7610, lng: 73.3780, km: 123.5, type: 'STATION', description: 'Ghat summit approach' },
  { code: 'LON',  name: 'Lonavla', lat: 18.7557, lng: 73.4072, km: 128.0, type: 'JUNCTION', description: 'Mumbai Division boundary with Pune Division' },
  { code: 'TLA',  name: 'Titwala', lat: 19.2980, lng: 73.2080, km: 64.0, type: 'STATION', description: 'NE branch suburban terminal' },
  { code: 'ASO',  name: 'Asangaon', lat: 19.4350, lng: 73.3080, km: 85.0, type: 'STATION', description: 'Thal Ghat approach section' },
  { code: 'KSRA', name: 'Kasara', lat: 19.6450, lng: 73.4850, km: 121.0, type: 'JUNCTION', description: 'Thal Ghat Base (Igatpuri banker yard)' }
];

/* ─── Real Track Polylines ─── */
export const CR_TRACK_SEGMENTS: TrackSegment[] = [
  {
    id: 'TRK-CSTM-DDR-UP',
    name: 'CSMT – Dadar (UP Fast Line)',
    sectionCode: 'CSTM-DDR',
    startStation: 'CSMT',
    endStation: 'DDR',
    trackName: 'UP Fast Line',
    status: 'SAFETY_CRITICAL',
    speedLimitKmph: 105,
    imposedSpeedLimit: 20,
    lengthKm: 9.0,
    gradient: '1:200 Level Suburban',
    linesCount: 4,
    traction: '25 kV AC 50Hz',
    coordinates: [
      [18.9402, 72.8356],
      [18.9520, 72.8340],
      [18.9640, 72.8335],
      [18.9754, 72.8337],
      [18.9950, 72.8370],
      [19.0060, 72.8400],
      [19.0182, 72.8436]
    ],
    activeBlock: {
      blockId: 'BLK-2026-0527-01',
      type: 'Traffic',
      timeWindow: 'May 27, 01:00 – 05:00',
      durationHrs: 4.0,
      status: 'SANCTIONED',
      department: 'TMS (Track Engineering)',
      assignedGang: 'P-Way Dadar 35-man gang + Flash Butt Welder'
    },
    safetyAlert: {
      severity: 'CRITICAL',
      issue: 'Transverse Rail Fracture (IMR Flaw 112)',
      details: 'Detected by Ultrasonic Testing (USFD) at km 4.8. Temporary 20 kmph speed restriction imposed.',
      sensorReading: 'Crack depth: 45% of rail head | Vibration: 0.38g',
      sourceDept: 'TMS'
    },
    aiConflictAnalysis: {
      hasConflict: true,
      clashingTrain: 'Mail Night Rake 97001 (04:30)',
      delayImpactMins: 18,
      recommendation: 'Divert Night Suburban local to UP Slow Line during 01:00–05:00 window.',
      alternativeRoute: 'UP Slow Line via Platform 3 at Dadar'
    }
  },
  {
    id: 'TRK-DDR-CLA',
    name: 'Dadar – Kurla (Quadruple Section)',
    sectionCode: 'DDR-CLA',
    startStation: 'DDR',
    endStation: 'CLA',
    trackName: 'UP/DN Main Lines',
    status: 'NORMAL',
    speedLimitKmph: 105,
    lengthKm: 6.2,
    gradient: 'Level 1:300',
    linesCount: 4,
    traction: '25 kV AC 50Hz',
    coordinates: [
      [19.0182, 72.8436],
      [19.0320, 72.8520],
      [19.0480, 72.8650],
      [19.0657, 72.8793]
    ],
    aiConflictAnalysis: {
      hasConflict: false,
      delayImpactMins: 0,
      recommendation: 'Optimal mainline throughput. Green headway profile.',
      alternativeRoute: 'N/A (Clear Corridor)'
    }
  },
  {
    id: 'TRK-CLA-THN',
    name: 'Kurla – Thane (Suburban Quadruple)',
    sectionCode: 'CLA-THN',
    startStation: 'CLA',
    endStation: 'THN',
    trackName: 'DOWN Fast Line',
    status: 'SAFETY_CRITICAL',
    speedLimitKmph: 110,
    imposedSpeedLimit: 45,
    lengthKm: 18.5,
    gradient: 'Level 1:250',
    linesCount: 4,
    traction: '25 kV AC 50Hz',
    coordinates: [
      [19.0657, 72.8793],
      [19.0863, 72.9082],
      [19.1080, 72.9210],
      [19.1280, 72.9290],
      [19.1442, 72.9372],
      [19.1650, 72.9550],
      [19.1860, 72.9759]
    ],
    safetyAlert: {
      severity: 'CRITICAL',
      issue: 'Main Signal Head Failure (Kalyan Up Home)',
      details: 'Signal operating on manual pilot aspect for 31 days. Aspect restoration mandatory.',
      sensorReading: 'Lux output: 120 (Rated 350) | Leakage: 14.5mA',
      sourceDept: 'SMMS'
    },
    aiConflictAnalysis: {
      hasConflict: true,
      clashingTrain: 'Fast Local 97015 (13:10)',
      delayImpactMins: 12,
      recommendation: 'Single aspect pilot authorization with automatic block shadow clearance.',
      alternativeRoute: 'DN Slow Line bypass'
    }
  },
  {
    id: 'TRK-THN-KYN',
    name: 'Thane – Kalyan (Heavy Traffic Quadruple)',
    sectionCode: 'THN-KYN',
    startStation: 'THN',
    endStation: 'KYN',
    trackName: 'DN Slow Line',
    status: 'BLOCKED',
    speedLimitKmph: 110,
    lengthKm: 20.3,
    gradient: 'Level 1:200',
    linesCount: 4,
    traction: '25 kV AC 50Hz',
    coordinates: [
      [19.1860, 72.9759],
      [19.1887, 73.0425],
      [19.2020, 73.0650],
      [19.2183, 73.0868],
      [19.2320, 73.1100],
      [19.2437, 73.1355]
    ],
    activeBlock: {
      blockId: 'BLK-2026-0527-02',
      type: 'Power',
      timeWindow: 'May 27, 11:00 – 15:00',
      durationHrs: 4.0,
      status: 'SANCTIONED',
      department: 'TDMS & TMS Joint',
      assignedGang: 'Tower Wagon TW-18 + Track Gang 12'
    },
    aiConflictAnalysis: {
      hasConflict: false,
      delayImpactMins: 0,
      recommendation: 'Shadow block bundling successfully eliminated 2 separate downtime windows.',
      alternativeRoute: 'DN Fast Line diversion for slow rakes'
    }
  },
  {
    id: 'TRK-KYN-KJT',
    name: 'Kalyan – Karjat (Mainline Dual Track)',
    sectionCode: 'KYN-KJT',
    startStation: 'KYN',
    endStation: 'KJT',
    trackName: 'UP Main Line',
    status: 'SAFETY_CRITICAL',
    speedLimitKmph: 120,
    imposedSpeedLimit: 30,
    lengthKm: 46.1,
    gradient: '1:100 undulating',
    linesCount: 2,
    traction: '25 kV AC 50Hz',
    coordinates: [
      [19.2437, 73.1355],
      [19.2310, 73.1550],
      [19.2190, 73.1670],
      [19.2025, 73.1920],
      [19.1555, 73.2380],
      [19.1020, 73.2850],
      [19.0280, 73.3180],
      [18.9680, 73.3280],
      [18.9102, 73.3283]
    ],
    activeBlock: {
      blockId: 'BLK-2026-0526-01',
      type: 'Integrated Joint',
      timeWindow: 'May 26, 10:00 – 14:00',
      durationHrs: 4.0,
      status: 'SANCTIONED',
      department: 'TDMS & TMS Integrated',
      assignedGang: 'Tower Wagon OHE-TW-42 + CSM Rail Grinder RG-30'
    },
    safetyAlert: {
      severity: 'CRITICAL',
      issue: 'Severe Contact Wire Wear (78% Cross-section reduction)',
      details: 'Current thickness 8.1 mm vs 12.24 mm nominal. Imminent pantograph snapping hazard in high-current zones.',
      sensorReading: 'Wire thickness: 8.1 mm | Sparking Index: 4.2 | Overdue: 22 days',
      sourceDept: 'TDMS'
    },
    aiConflictAnalysis: {
      hasConflict: true,
      clashingTrain: 'Train 11019 Konark Express (11:45)',
      delayImpactMins: 45,
      recommendation: 'Single-track pilot working on DOWN line during 10:00–14:00 block; saves 45 min delay.',
      alternativeRoute: 'DOWN Main Line single-track reversible pilot'
    }
  },
  {
    id: 'TRK-KJT-LON',
    name: 'Karjat – Lonavla (Bhor Ghat Mountain Line 1:37)',
    sectionCode: 'KJT-LON',
    startStation: 'KJT',
    endStation: 'LON',
    trackName: 'Mid Line (Ghat Section)',
    status: 'BLOCKED',
    speedLimitKmph: 60,
    imposedSpeedLimit: 25,
    lengthKm: 28.4,
    gradient: '1:37 Steep Mountain Incline',
    linesCount: 3,
    traction: '25 kV AC 50Hz Triple Banked',
    coordinates: [
      [18.9102, 73.3283],
      [18.8820, 73.3420],
      [18.8450, 73.3650],
      [18.8100, 73.3750],
      [18.7800, 73.3770],
      [18.7610, 73.3780],
      [18.7557, 73.4072]
    ],
    activeBlock: {
      blockId: 'BLK-2026-0526-02',
      type: 'Power',
      timeWindow: 'May 26, 22:00 – May 27, 02:00',
      durationHrs: 4.0,
      status: 'SANCTIONED',
      department: 'TDMS (Traction)',
      assignedGang: 'Crane Rake #7 + Ghat TRD Specialized Squad'
    },
    safetyAlert: {
      severity: 'CRITICAL',
      issue: 'Tilted OHE Mast #104/12 Foundation Settlement',
      details: 'Slope settlement on 1:37 ghat incline caused mast tilt angle of 3.8° (exceeds 3.5° limit).',
      sensorReading: 'Mast tilt: 3.8° | Soil settlement: 5.4 cm | Wind load: Vulnerable',
      sourceDept: 'TDMS'
    },
    aiConflictAnalysis: {
      hasConflict: false,
      delayImpactMins: 0,
      recommendation: 'Night shadow window scheduled between scheduled banker loco repositioning slots.',
      alternativeRoute: 'UP / DOWN Lines available for non-banked trains'
    }
  },
  {
    id: 'TRK-KYN-KSRA',
    name: 'Kalyan – Kasara (Thal Ghat North-East Line)',
    sectionCode: 'KYN-KSRA',
    startStation: 'KYN',
    endStation: 'KSRA',
    trackName: 'UP/DN Main Lines',
    status: 'NORMAL',
    speedLimitKmph: 110,
    lengthKm: 67.0,
    gradient: '1:150 Undulating',
    linesCount: 2,
    traction: '25 kV AC 50Hz',
    coordinates: [
      [19.2437, 73.1355],
      [19.2980, 73.2080],
      [19.3650, 73.2550],
      [19.4350, 73.3080],
      [19.5200, 73.3850],
      [19.6450, 73.4850]
    ],
    aiConflictAnalysis: {
      hasConflict: false,
      delayImpactMins: 0,
      recommendation: 'Standard headway. Normal goods and Mail/Express flow.',
      alternativeRoute: 'N/A'
    }
  }
];

/* ─── Live Moving Trains Data ─── */
export const CR_LIVE_TRAINS: LiveTrain[] = [
  {
    id: 'TRN-22225',
    trainNo: '22225',
    trainName: 'Vande Bharat Express',
    type: 'VANDE_BHARAT',
    origin: 'CSMT',
    destination: 'Solapur',
    direction: 'DOWN',
    currentLat: 19.1750,
    currentLng: 73.2200,
    nearestStation: 'Badlapur (km 64.2)',
    locationKm: 64.2,
    speedKmph: 110,
    baseSpeedKmph: 110,
    delayMinutes: 0,
    status: 'ON_TIME',
    eta: '17:15 IST (Solapur)',
    rakeType: '16-Car Vande Bharat Rake (25kV)',
    trackSegmentId: 'TRK-KYN-KJT',
    assignedTrack: 'DOWN Main Line',
    pathCoordinates: [
      [19.2437, 73.1355],
      [19.2025, 73.1920],
      [19.1555, 73.2380],
      [19.1020, 73.2850],
      [19.0280, 73.3180],
      [18.9102, 73.3283]
    ],
    currentPathIndex: 2
  },
  {
    id: 'TRN-12123',
    trainNo: '12123',
    trainName: 'Deccan Queen Superfast',
    type: 'MAIL_EXPRESS',
    origin: 'CSMT',
    destination: 'Pune Junction',
    direction: 'DOWN',
    currentLat: 18.8250,
    currentLng: 73.3700,
    nearestStation: 'Monkey Hill Ghat (km 115.0)',
    locationKm: 115.0,
    speedKmph: 42,
    baseSpeedKmph: 42,
    delayMinutes: 2,
    status: 'ON_TIME',
    eta: '19:05 IST (Pune)',
    rakeType: 'LHB 17-Car Dining Car Rake',
    trackSegmentId: 'TRK-KJT-LON',
    assignedTrack: 'DOWN Ghat Track (WAG-9 Tri-Banker Attached)',
    pathCoordinates: [
      [18.9102, 73.3283],
      [18.8450, 73.3650],
      [18.8100, 73.3750],
      [18.7610, 73.3780],
      [18.7557, 73.4072]
    ],
    currentPathIndex: 2
  },
  {
    id: 'TRN-97001',
    trainNo: '97001',
    trainName: 'Mumbai Fast Suburban EMU',
    type: 'SUBURBAN_FAST',
    origin: 'CSMT',
    destination: 'Kalyan',
    direction: 'DOWN',
    currentLat: 19.1100,
    currentLng: 72.9220,
    nearestStation: 'Bhandup (km 26.5)',
    locationKm: 26.5,
    speedKmph: 84,
    baseSpeedKmph: 84,
    delayMinutes: 0,
    status: 'ON_TIME',
    eta: '11:42 IST (Kalyan)',
    rakeType: '12-Car Medha AC EMU Rake',
    trackSegmentId: 'TRK-CLA-THN',
    assignedTrack: 'DOWN Fast Line',
    pathCoordinates: [
      [19.0182, 72.8436],
      [19.0657, 72.8793],
      [19.0863, 72.9082],
      [19.1442, 72.9372],
      [19.1860, 72.9759],
      [19.2437, 73.1355]
    ],
    currentPathIndex: 3
  },
  {
    id: 'TRN-11019',
    trainNo: '11019',
    trainName: 'Konark Express',
    type: 'MAIL_EXPRESS',
    origin: 'CSMT',
    destination: 'Bhubaneswar',
    direction: 'DOWN',
    currentLat: 19.2250,
    currentLng: 73.1000,
    nearestStation: 'Dombivli Approach (km 49.0)',
    locationKm: 49.0,
    speedKmph: 68,
    baseSpeedKmph: 68,
    delayMinutes: 8,
    status: 'DELAYED',
    eta: '12:10 IST (Karjat)',
    rakeType: 'LHB 22-Car Rake (WAP-7)',
    trackSegmentId: 'TRK-THN-KYN',
    assignedTrack: 'DOWN Fast Line',
    pathCoordinates: [
      [19.1860, 72.9759],
      [19.2183, 73.0868],
      [19.2437, 73.1355],
      [19.1555, 73.2380],
      [18.9102, 73.3283]
    ],
    currentPathIndex: 1
  },
  {
    id: 'TRN-12128',
    trainNo: '12128',
    trainName: 'Pune – CSMT Intercity',
    type: 'MAIL_EXPRESS',
    origin: 'Pune',
    destination: 'CSMT Mumbai',
    direction: 'UP',
    currentLat: 18.9950,
    currentLng: 73.3220,
    nearestStation: 'Neral (km 89.2)',
    locationKm: 89.2,
    speedKmph: 96,
    baseSpeedKmph: 96,
    delayMinutes: 0,
    status: 'ON_TIME',
    eta: '12:35 IST (CSMT)',
    rakeType: '14-Car Superfast Rake',
    trackSegmentId: 'TRK-KYN-KJT',
    assignedTrack: 'UP Main Line',
    pathCoordinates: [
      [18.9102, 73.3283],
      [19.0280, 73.3180],
      [19.1555, 73.2380],
      [19.2437, 73.1355],
      [19.1860, 72.9759],
      [19.0182, 72.8436],
      [18.9402, 72.8356]
    ],
    currentPathIndex: 1
  },
  {
    id: 'TRN-22223',
    trainNo: '22223',
    trainName: 'Vande Bharat (Shirdi)',
    type: 'VANDE_BHARAT',
    origin: 'CSMT',
    destination: 'Sainagar Shirdi',
    direction: 'DOWN',
    currentLat: 19.3800,
    currentLng: 73.2700,
    nearestStation: 'Asangaon (km 84.5)',
    locationKm: 84.5,
    speedKmph: 110,
    baseSpeedKmph: 110,
    delayMinutes: 0,
    status: 'ON_TIME',
    eta: '11:30 IST (Shirdi)',
    rakeType: '16-Car Vande Bharat Rake',
    trackSegmentId: 'TRK-KYN-KSRA',
    assignedTrack: 'DOWN North-East Line',
    pathCoordinates: [
      [19.2437, 73.1355],
      [19.2980, 73.2080],
      [19.3650, 73.2550],
      [19.4350, 73.3080],
      [19.5200, 73.3850],
      [19.6450, 73.4850]
    ],
    currentPathIndex: 2
  },
  {
    id: 'TRN-97103',
    trainNo: '97103',
    trainName: 'Kasara Fast Suburban Local',
    type: 'SUBURBAN_FAST',
    origin: 'CSMT',
    destination: 'Kasara (Thal Ghat)',
    direction: 'DOWN',
    currentLat: 19.5200,
    currentLng: 73.3850,
    nearestStation: 'Kasara Approach (km 112.0)',
    locationKm: 112.0,
    speedKmph: 78,
    baseSpeedKmph: 78,
    delayMinutes: 4,
    status: 'ON_TIME',
    eta: '13:05 IST (Kasara)',
    rakeType: '12-Car Suburban EMU',
    trackSegmentId: 'TRK-KYN-KSRA',
    assignedTrack: 'DOWN Main Line',
    pathCoordinates: [
      [19.2437, 73.1355],
      [19.3650, 73.2550],
      [19.4350, 73.3080],
      [19.5200, 73.3850],
      [19.6450, 73.4850]
    ],
    currentPathIndex: 3
  },
  {
    id: 'TRN-FRT-88',
    trainNo: 'FRT-8842',
    trainName: 'JNPT Double-Stack Container',
    type: 'FREIGHT',
    origin: 'JNPT Port Yard',
    destination: 'North ICD Depot',
    direction: 'UP',
    currentLat: 19.0400,
    currentLng: 72.8580,
    nearestStation: 'Kurla Interchange (km 14.8)',
    locationKm: 14.8,
    speedKmph: 52,
    baseSpeedKmph: 52,
    delayMinutes: 0,
    status: 'ON_TIME',
    eta: '18:40 IST (North Yard)',
    rakeType: '45-Wagon BLCA Container Rake (Twin WAG-9HC)',
    trackSegmentId: 'TRK-DDR-CLA',
    assignedTrack: 'UP Freight Bypass Line',
    pathCoordinates: [
      [19.0657, 72.8793],
      [19.0480, 72.8650],
      [19.0320, 72.8520],
      [19.0182, 72.8436]
    ],
    currentPathIndex: 1
  }
];
