import { CarTaxiFront, Crosshair, Minus, Plus, X } from 'lucide-react';
import { type PointerEvent, useRef, useState } from 'react';
import { MAP_LANDMARKS, formatMinutesAsClock } from '../data/kolkataData';
import type { MapLandmark, RouteStop } from '../types/gazette';

interface KolkataVectorMapProps {
  stops: RouteStop[];
  baseStartMinutes: number;
  svgRoutePath: string;
  selectedStopId: string | null;
  onSelectStop: (stopId: string) => void;
}

export function KolkataVectorMap({
  stops,
  baseStartMinutes,
  svgRoutePath,
  selectedStopId,
  onSelectStop,
}: KolkataVectorMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedLandmark, setSelectedLandmark] = useState<MapLandmark | null>(null);
  const draggingRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const handleZoomIn = () => setZoom((z) => Math.min(1.85, Number((z + 0.2).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.2).toFixed(2))));
  const handleRecenter = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedLandmark(null);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    setPan({
      x: Math.max(-180, Math.min(180, draggingRef.current.origX + dx)),
      y: Math.max(-180, Math.min(180, draggingRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  const stopColor = (accent: RouteStop['accentColor']) => {
    switch (accent) {
      case 'terracotta':
        return '#ac3320';
      case 'blue':
        return '#2b6cb0';
      case 'emerald':
        return '#256a51';
      default:
        return '#F5B014';
    }
  };

  return (
    <div id="heritage-map" className="lg:col-span-7 lg:sticky lg:top-24 scroll-mt-24">
      <div className="relative bg-[#f7f3ef] rounded-3xl overflow-hidden shadow-lg p-2 sm:p-4 border border-[#d5c4ac]/60">
        {/* Stylized Vector Cartography Canvas */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-full h-[540px] sm:h-[640px] bg-[#FAF6F0] rounded-2xl overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
        >
          <svg
            viewBox="0 0 800 700"
            className="w-full h-full transition-transform duration-200 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Interactive architectural vector map of Kolkata showing the Hooghly River, Howrah Bridge, heritage tramlines, and the selected route"
          >
            <defs>
              <linearGradient id="riverGradient" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="#CDE0E2" />
                <stop offset="50%" stopColor="#BAD3D4" />
                <stop offset="100%" stopColor="#A5C6C8" />
              </linearGradient>
              <filter id="routeGlow" height="140%" width="140%" x="-20%" y="-20%">
                <feGaussianBlur result="blur" stdDeviation="3" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Antique Cartographic Grid */}
            <g stroke="#EAE4DC" strokeDasharray="4 8" strokeWidth="0.75">
              {[100, 200, 300, 400, 500, 600, 700].map((x) => (
                <line key={`vx-${x}`} x1={x} x2={x} y1="0" y2="700" />
              ))}
              {[100, 200, 300, 400, 500, 600].map((y) => (
                <line key={`hy-${y}`} x1="0" x2="800" y1={y} y2={y} />
              ))}
            </g>

            {/* Hooghly (Ganges) River Flow */}
            <path
              d="M 280 0 C 260 120, 220 220, 190 310 C 150 420, 170 550, 140 700 L 40 700 C 70 550, 50 420, 90 310 C 120 220, 160 120, 180 0 Z"
              fill="url(#riverGradient)"
            />
            <text
              fill="#4E7274"
              fontFamily="'Space Mono', monospace"
              fontSize="11"
              letterSpacing="3.5"
              transform="rotate(-72 135 245)"
              x="135"
              y="245"
            >
              HOOGHLY RIVER (BHAGIRATHI-GANGA)
            </text>

            {/* District Labels */}
            <text
              fill="#B3A593"
              fontFamily="'Playfair Display', serif"
              fontSize="13"
              fontStyle="italic"
              x="540"
              y="145"
            >
              North Calcutta · Shyambazar
            </text>
            <text
              fill="#B3A593"
              fontFamily="'Playfair Display', serif"
              fontSize="13"
              fontStyle="italic"
              x="520"
              y="400"
            >
              BBD Bagh &amp; Central Ave
            </text>
            <text
              fill="#B3A593"
              fontFamily="'Playfair Display', serif"
              fontSize="13"
              fontStyle="italic"
              x="470"
              y="625"
            >
              Chowringhee &amp; Maidan
            </text>

            {/* Arterial Road Network */}
            <g stroke="#E2D9CF" strokeWidth="2.2">
              <path d="M 285 20 C 270 120, 235 220, 205 315 C 190 400, 185 520, 175 680" />
              <path d="M 460 30 L 460 640" />
              <path d="M 210 305 L 720 305" />
              <path d="M 320 540 L 740 540" />
              <path d="M 520 20 L 460 305" />
            </g>

            {/* Heritage Tram Track Overlays */}
            <g opacity="0.55" stroke="#ac3320" strokeDasharray="6 3" strokeWidth="1.5">
              <path d="M 460 540 C 460 480, 460 380, 460 305 C 460 220, 480 150, 480 80" />
              <path d="M 380 540 L 460 540" />
              <path d="M 380 470 L 460 470" />
            </g>

            {/* Howrah Bridge (Rabindra Setu) */}
            <g
              className="cursor-pointer"
              onClick={() =>
                setSelectedLandmark(
                  MAP_LANDMARKS.find((l) => l.id === 'landmark-howrah') ?? null
                )
              }
            >
              <line
                stroke="#ac3320"
                strokeLinecap="round"
                strokeWidth="4.5"
                x1="105"
                x2="250"
                y1="320"
                y2="300"
              />
              <path d="M 120 318 L 175 285 L 235 302" fill="none" stroke="#ac3320" strokeWidth="2.5" />
              <path d="M 140 315 L 175 301 L 210 305" fill="none" stroke="#ac3320" strokeWidth="1.8" />
              <rect fill="#F5B014" height="16" rx="3" width="102" x="104" y="272" />
              <text
                fill="#271900"
                fontFamily="'DM Sans', sans-serif"
                fontSize="9"
                fontWeight="700"
                x="110"
                y="283"
              >
                HOWRAH BRIDGE
              </text>
            </g>

            {/* Vidyasagar Setu */}
            <g id="vidyasagar-setu">
              <line
                stroke="#2b6cb0"
                strokeDasharray="3 4"
                strokeLinecap="round"
                strokeWidth="3"
                x1="88"
                x2="215"
                y1="560"
                y2="520"
              />
              <text
                fill="#2b6cb0"
                fontFamily="'DM Sans', sans-serif"
                fontSize="9"
                fontWeight="700"
                x="62"
                y="584"
              >
                VIDYASAGAR SETU
              </text>
            </g>

            {/* Active Route Trajectory */}
            <path
              className="animate-route-dash"
              d={svgRoutePath}
              fill="none"
              filter="url(#routeGlow)"
              stroke="#F5B014"
              strokeDasharray="10 6"
              strokeLinecap="round"
              strokeWidth="4.5"
            />
            <path
              d={svgRoutePath}
              fill="none"
              stroke="#ac3320"
              strokeLinecap="round"
              strokeWidth="1.5"
            />

            {/* Secondary Heritage Landmarks */}
            {MAP_LANDMARKS.filter((l) => l.id !== 'landmark-howrah').map((lm) => {
              const isSelected = selectedLandmark?.id === lm.id;
              const isVictoria = lm.id === 'landmark-victoria';
              return (
                <g
                  key={lm.id}
                  transform={`translate(${lm.x}, ${lm.y})`}
                  onClick={() => setSelectedLandmark(lm)}
                  className="cursor-pointer"
                >
                  <rect
                    fill={isSelected ? '#ac3320' : isVictoria ? '#256A51' : '#837561'}
                    height={isVictoria ? 10 : 7}
                    width={isVictoria ? 10 : 7}
                    rx="1.5"
                    transform="rotate(45)"
                    x={isVictoria ? -5 : -3.5}
                    y={isVictoria ? -5 : -3.5}
                  />
                  <text
                    fill="#1C1B1A"
                    fontFamily={isVictoria ? "'Playfair Display', serif" : "'DM Sans', sans-serif"}
                    fontSize={isVictoria ? '10.5' : '9'}
                    fontWeight={isVictoria || isSelected ? '700' : '600'}
                    x="12"
                    y="3"
                  >
                    {lm.name}
                  </text>
                  {isVictoria && (
                    <text
                      fill="#256A51"
                      fontFamily="'Space Mono', monospace"
                      fontSize="8"
                      x="12"
                      y="13"
                    >
                      {lm.subtitle}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Active Route Stop Markers */}
            {stops.map((stop) => {
              const isSelected = selectedStopId === stop.id;
              const fill = stopColor(stop.accentColor);
              const alignLeft = stop.mapX < 310;
              const clockText = formatMinutesAsClock(baseStartMinutes + stop.offsetMinutes);

              return (
                <g
                  key={stop.id}
                  transform={`translate(${stop.mapX}, ${stop.mapY})`}
                  onClick={() => {
                    onSelectStop(stop.id);
                    setSelectedLandmark(null);
                  }}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle fill={fill} fillOpacity="0.22" r="18" />
                  )}
                  <circle
                    fill={fill}
                    r={isSelected ? 9.5 : 7.5}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text
                    fill="#1C1B1A"
                    fontFamily="'Playfair Display', serif"
                    fontSize="12"
                    fontWeight="700"
                    textAnchor={alignLeft ? 'end' : 'start'}
                    x={alignLeft ? -14 : 14}
                    y="0"
                  >
                    {stop.shortMapName}
                  </text>
                  <text
                    fill="#514533"
                    fontFamily="'Space Mono', monospace"
                    fontSize="9"
                    textAnchor={alignLeft ? 'end' : 'start'}
                    x={alignLeft ? -14 : 14}
                    y="12"
                  >
                    {clockText} · {stop.mapSubtitle}
                  </text>
                </g>
              );
            })}

            {/* Compass Rose */}
            <g transform="translate(730, 625)">
              <circle cx="0" cy="0" r="24" fill="#FAF6F0" fillOpacity="0.9" stroke="#d5c4ac" strokeWidth="1" />
              <path d="M 0 -19 L 4.5 0 L 0 0 Z" fill="#F5B014" />
              <path d="M 0 -19 L -4.5 0 L 0 0 Z" fill="#ac3320" />
              <path d="M -19 0 L 0 4.5 L 19 0 L 0 -4.5 Z" fill="#837561" fillOpacity="0.65" />
              <text fill="#ac3320" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700" x="-3" y="-26">
                N
              </text>
              <text fill="#837561" fontFamily="'Space Mono', monospace" fontSize="8" x="-2.5" y="34">
                S
              </text>
            </g>
          </svg>

          {/* Floating Map Context Cards */}
          <div className="absolute top-3.5 left-3.5 flex flex-col gap-2 pointer-events-none">
            <div className="backdrop-blur-md bg-white/90 border border-[#d5c4ac]/70 shadow-sm rounded-full px-3.5 py-1.5 flex items-center gap-2">
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#2b6cb0] font-bold uppercase tracking-wider">
                Hooghly Dawn Breezes · 14 Knots E
              </span>
            </div>
            <div className="backdrop-blur-md bg-white/90 border border-[#f5b014]/50 shadow-sm rounded-full px-3.5 py-1.5 flex items-center gap-2">
              <CarTaxiFront className="w-3.5 h-3.5 text-[#7d5700]" />
              <span className="font-[family-name:var(--font-sans)] text-xs text-[#1c1b1a] font-medium">
                Ambassadors on Strand Rd: Active
              </span>
            </div>
          </div>

          {/* Selected Landmark / Pin Architectural Note Overlay */}
          {selectedLandmark && (
            <div className="absolute bottom-16 left-3.5 max-w-xs bg-white/95 backdrop-blur-md border border-[#d5c4ac] rounded-2xl p-3.5 shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#ac3320] font-bold">
                    {selectedLandmark.era} · {selectedLandmark.architecturalStyle}
                  </p>
                  <h4 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#1c1b1a] mt-0.5">
                    {selectedLandmark.name}
                  </h4>
                  <p className="font-[family-name:var(--font-sans)] text-xs text-[#514533] mt-0.5">
                    {selectedLandmark.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLandmark(null)}
                  aria-label="Close landmark card"
                  className="text-[#837561] hover:text-[#1c1b1a] p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Bottom Floating Vector Zoom Controls */}
          <div className="absolute bottom-3.5 right-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in map"
              className="backdrop-blur-md bg-white/95 border border-[#d5c4ac] shadow-sm w-9 h-9 rounded-full flex items-center justify-center text-[#1c1b1a] hover:bg-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out map"
              className="backdrop-blur-md bg-white/95 border border-[#d5c4ac] shadow-sm w-9 h-9 rounded-full flex items-center justify-center text-[#1c1b1a] hover:bg-white transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRecenter}
              className="backdrop-blur-md bg-white/95 border border-[#d5c4ac] shadow-sm px-3.5 h-9 rounded-full flex items-center gap-1.5 text-[#1c1b1a] hover:bg-white transition-colors font-[family-name:var(--font-mono)] text-[11px] font-bold cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5 text-[#7d5700]" />
              <span>Recenter</span>
            </button>
          </div>
        </div>

        {/* Cartographic Legend Strip */}
        <div className="pt-3 px-2 flex flex-wrap items-center justify-between gap-2 text-[#514533] font-[family-name:var(--font-mono)] text-[11px]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-1 bg-[#f5b014] rounded-full inline-block" />
              Active Trajectory
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-0 border-t-2 border-dashed border-[#ac3320] inline-block" />
              Heritage Tram Tracks
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2b6cb0] inline-block" />
              River Ghat Crossing
            </span>
          </div>
          <span className="text-[#837561]">
            Click any pin or drag map to inspect landmarks · Zoom {Math.round(zoom * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}
