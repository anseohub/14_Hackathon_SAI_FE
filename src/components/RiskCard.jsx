import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

export default function RiskCard({ risk, index, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border p-4 flex flex-col gap-2.5 cursor-pointer transition-colors ${
        active ? "border-brand-500 bg-brand-50/40" : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 text-[11px] flex items-center justify-center shrink-0">
          {index + 1}
        </span>
        <AlertTriangle size={14} className="text-amber-500 shrink-0" />
        <p className="text-sm font-medium text-gray-800">{risk.title}</p>
      </div>
      <p className="text-xs text-gray-400 leading-relaxed">{risk.reason}</p>
      <div className="flex items-start gap-1.5 bg-gray-50 rounded-lg px-3 py-2">
        <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <p className="text-xs text-gray-700">{risk.fix.ko}</p>
          <p className="text-[11px] text-gray-400 italic">{risk.fix.en}</p>
        </div>
      </div>
    </div>
  );
}
