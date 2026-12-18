import { useState } from 'react';
import { Server, Shield } from 'lucide-react';
import type { Sector } from '../types/course';

interface SectorArtworkProps {
  sector: Sector;
  className?: string;
}

export function SectorArtwork({ sector, className = '' }: SectorArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (sector.id === 'server-ssrf' || !sector.imageUrl || imgFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#0C141D] via-[#0F1B26] to-[#091118] ${className}`}
        role="img"
        aria-label={`${sector.districtName} architectural illustration`}
      >
        <svg
          viewBox="0 0 640 360"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="rackGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.04" />
            </linearGradient>
            <radialGradient id="farmHorizon" cx="50%" cy="62%" r="55%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.24" />
              <stop offset="60%" stopColor="#0E2230" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#091118" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#0B121A" />
          <ellipse cx="320" cy="220" rx="340" ry="180" fill="url(#farmHorizon)" />

          {/* Perspective floor grid */}
          <g stroke="#22D3EE" strokeOpacity="0.14" strokeWidth="1">
            {Array.from({ length: 9 }).map((_, idx) => (
              <line
                key={`v-${idx}`}
                x1={320}
                y1={165}
                x2={-80 + idx * 100}
                y2={360}
              />
            ))}
            {[200, 232, 272, 320].map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="640" y2={y} />
            ))}
          </g>

          {/* Left server monoliths */}
          {[
            { x: 40, y: 78, w: 68, h: 215 },
            { x: 128, y: 108, w: 56, h: 175 },
            { x: 202, y: 132, w: 42, h: 138 },
          ].map((rack, i) => (
            <g key={`l-${i}`}>
              <rect
                x={rack.x}
                y={rack.y}
                width={rack.w}
                height={rack.h}
                rx="3"
                fill="#111A24"
                stroke="#2C4256"
                strokeWidth="1.2"
              />
              <rect
                x={rack.x + 6}
                y={rack.y + 8}
                width={rack.w - 12}
                height={rack.h - 16}
                fill="url(#rackGlow)"
              />
              {Array.from({ length: 7 }).map((_, row) => (
                <line
                  key={row}
                  x1={rack.x + 12}
                  y1={rack.y + 22 + row * 22}
                  x2={rack.x + rack.w - 12}
                  y2={rack.y + 22 + row * 22}
                  stroke={row % 3 === 0 ? '#22D3EE' : '#10B981'}
                  strokeOpacity={row % 2 === 0 ? '0.65' : '0.35'}
                  strokeWidth="2.5"
                />
              ))}
            </g>
          ))}

          {/* Right server monoliths */}
          {[
            { x: 532, y: 78, w: 68, h: 215 },
            { x: 456, y: 108, w: 56, h: 175 },
            { x: 396, y: 132, w: 42, h: 138 },
          ].map((rack, i) => (
            <g key={`r-${i}`}>
              <rect
                x={rack.x}
                y={rack.y}
                width={rack.w}
                height={rack.h}
                rx="3"
                fill="#111A24"
                stroke="#2C4256"
                strokeWidth="1.2"
              />
              <rect
                x={rack.x + 6}
                y={rack.y + 8}
                width={rack.w - 12}
                height={rack.h - 16}
                fill="url(#rackGlow)"
              />
              {Array.from({ length: 7 }).map((_, row) => (
                <line
                  key={row}
                  x1={rack.x + 12}
                  y1={rack.y + 22 + row * 22}
                  x2={rack.x + rack.w - 12}
                  y2={rack.y + 22 + row * 22}
                  stroke={row % 2 === 0 ? '#22D3EE' : '#F59E0B'}
                  strokeOpacity={row === 2 ? '0.7' : '0.42'}
                  strokeWidth="2.5"
                />
              ))}
            </g>
          ))}

          {/* Central firewall archway */}
          <path
            d="M 272 255 L 272 135 L 320 105 L 368 135 L 368 255"
            fill="#0F1C26"
            stroke="#22D3EE"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <polygon
            points="320,136 346,152 346,184 320,206 294,184 294,152"
            fill="#102532"
            stroke="#10B981"
            strokeWidth="2"
          />
          <circle cx="320" cy="170" r="8" fill="#10B981" fillOpacity="0.8" />
          <line x1="272" y1="224" x2="368" y2="224" stroke="#22D3EE" strokeOpacity="0.45" strokeWidth="1.5" />
          <line x1="286" y1="238" x2="354" y2="238" stroke="#10B981" strokeOpacity="0.55" strokeWidth="1.5" />
        </svg>

        {imgFailed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0C141D]/90 p-4 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/70 text-emerald-400">
              {sector.id === 'server-ssrf' ? <Server className="h-5 w-5" /> : <Shield className="h-5 w-5" />}
            </div>
            <span className="text-sm font-medium text-slate-200">{sector.districtName}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={sector.imageUrl}
      alt={`${sector.districtName} — ${sector.title}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
