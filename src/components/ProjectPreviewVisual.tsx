import React from 'react';
import { ProjectItem } from '../data/portfolioData';

interface ProjectPreviewVisualProps {
  type: ProjectItem['previewType'];
}

export const ProjectPreviewVisual: React.FC<ProjectPreviewVisualProps> = ({ type }) => {
  if (type === 'ebill') {
    return (
      <div className="w-full h-full bg-[#041116] p-4 flex flex-col justify-between font-mono-tech text-[11px] text-slate-300 select-none">
        <div className="flex items-center justify-between border-b border-slate-300/15 pb-2">
          <span className="text-[#22d3ee] font-semibold">E-BILL POS · #INV-409</span>
          <span className="text-slate-400">DJANGO · SQL</span>
        </div>
        <div className="space-y-1.5 my-2">
          <div className="flex justify-between">
            <span>Masala Dosa ×2</span>
            <span className="tabular-nums text-white">₹180.00</span>
          </div>
          <div className="flex justify-between">
            <span>Filter Coffee ×2</span>
            <span className="tabular-nums text-white">₹90.00</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>GST (5%)</span>
            <span className="tabular-nums">₹13.50</span>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-300/15 pt-2 text-xs font-semibold">
          <span className="text-slate-400">NET PAYABLE</span>
          <span className="text-[#22d3ee] tabular-nums">₹283.50</span>
        </div>
      </div>
    );
  }

  if (type === 'dental') {
    return (
      <div className="w-full h-full bg-[#041116] p-4 flex flex-col justify-between font-mono-tech text-[11px] text-slate-300 select-none">
        <div className="flex items-center justify-between border-b border-slate-300/15 pb-2">
          <span className="text-[#22d3ee] font-semibold">CLINIC QUEUE</span>
          <span className="text-slate-400">JAVA · MYSQL</span>
        </div>
        <div className="space-y-2 my-2">
          <div className="flex items-center justify-between bg-[#081c24] px-2.5 py-1.5 rounded">
            <span className="text-white">09:30 · A. Sharma</span>
            <span className="text-[#22d3ee]">Root Canal</span>
          </div>
          <div className="flex items-center justify-between bg-[#081c24] px-2.5 py-1.5 rounded">
            <span className="text-white">10:15 · R. Nair</span>
            <span className="text-teal-300">Ortho Review</span>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-300/15 pt-2 text-slate-400">
          <span>PATIENT RECORDS</span>
          <span className="text-white">SYNCED</span>
        </div>
      </div>
    );
  }

  if (type === 'expense') {
    return (
      <div className="w-full h-full bg-[#041116] p-4 flex flex-col justify-between font-mono-tech text-[11px] text-slate-300 select-none">
        <div className="flex items-center justify-between border-b border-slate-300/15 pb-2">
          <span className="text-[#22d3ee] font-semibold">LEDGER OVERVIEW</span>
          <span className="text-slate-400">REACT · FIREBASE</span>
        </div>
        <div className="grid grid-cols-3 gap-2 my-2">
          <div className="bg-[#081c24] p-2 rounded">
            <div className="text-[9px] text-slate-400">INFLOW</div>
            <div className="text-xs text-teal-300 tabular-nums mt-0.5">+48,200</div>
          </div>
          <div className="bg-[#081c24] p-2 rounded">
            <div className="text-[9px] text-slate-400">OUTFLOW</div>
            <div className="text-xs text-slate-100 tabular-nums mt-0.5">-19,450</div>
          </div>
          <div className="bg-[#081c24] p-2 rounded">
            <div className="text-[9px] text-slate-400">SAVED</div>
            <div className="text-xs text-[#22d3ee] tabular-nums mt-0.5">28,750</div>
          </div>
        </div>
        <div className="flex items-end gap-1.5 h-8 pt-1">
          {[35, 60, 42, 78, 55, 68, 46].map((h, i) => (
            <div
              key={i}
              className="flex-1 bg-[#22d3ee]/70 rounded-t-sm"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (type === 'collab') {
    return (
      <div className="w-full h-full bg-[#041116] p-4 flex flex-col justify-between font-mono-tech text-[11px] text-slate-300 select-none">
        <div className="flex items-center justify-between border-b border-slate-300/15 pb-2">
          <span className="text-[#22d3ee] font-semibold">FULL STACK TOPOLOGY</span>
          <span className="text-slate-400">REST · GIT</span>
        </div>
        <div className="flex items-center justify-between gap-2 my-3 text-center">
          <div className="flex-1 bg-[#081c24] border border-slate-300/15 py-2.5 px-1 rounded">
            <div className="text-white font-semibold">REACT UI</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Client Layer</div>
          </div>
          <span className="text-[#22d3ee]">→</span>
          <div className="flex-1 bg-[#081c24] border border-[#22d3ee]/35 py-2.5 px-1 rounded">
            <div className="text-[#22d3ee] font-semibold">API CORE</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Node / Django</div>
          </div>
          <span className="text-[#22d3ee]">→</span>
          <div className="flex-1 bg-[#081c24] border border-slate-300/15 py-2.5 px-1 rounded">
            <div className="text-white font-semibold">SQL / NOSQL</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Persistence</div>
          </div>
        </div>
        <div className="text-[10px] text-slate-400 border-t border-slate-300/15 pt-2">
          MODULAR ARCHITECTURE · CODE REVIEWED
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#041116] p-4 flex flex-col justify-between font-mono-tech text-[11px] text-slate-300 select-none">
      <div className="flex items-center justify-between border-b border-slate-300/15 pb-2">
        <span className="text-[#22d3ee] font-semibold">LIVE WEATHER FEED</span>
        <span className="text-slate-400">REST API</span>
      </div>
      <div className="flex items-center justify-between my-2">
        <div>
          <div className="text-2xl font-display tracking-wider text-white tabular-nums">
            29°C
          </div>
          <div className="text-[10px] text-slate-400">PARTLY CLOUDY · CHENNAI</div>
        </div>
        <svg viewBox="0 0 48 48" className="w-11 h-11 text-[#22d3ee]" fill="none">
          <circle cx="20" cy="20" r="8" stroke="currentColor" strokeWidth="2" />
          <path
            d="M18 33h16a6 6 0 0 0 .5-12A9 9 0 0 0 17 23a5 5 0 0 0 1 10Z"
            fill="rgba(34,211,238,0.18)"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </div>
      <div className="grid grid-cols-3 gap-2 border-t border-slate-300/15 pt-2 text-[10px]">
        <span>HUM 64%</span>
        <span>WIND 14 km/h</span>
        <span className="text-[#22d3ee]">UV MOD</span>
      </div>
    </div>
  );
};
