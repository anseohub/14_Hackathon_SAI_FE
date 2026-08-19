import React from "react";
import { MessagesSquare, Users, MessageSquareWarning, Handshake, ChevronRight } from "lucide-react";

const ICONS = {
  chat: MessagesSquare,
  feedback: Users,
  alert: MessageSquareWarning,
  handshake: Handshake,
};

export default function SituationCard({ situation, onClick }) {
  const Icon = ICONS[situation.icon] || MessagesSquare;
  const tags = situation.tag.split(" · ");

  return (
    <div className="rounded-2xl border border-gray-100 p-4 flex flex-col gap-3 hover:border-brand-200 hover:shadow-sm transition-all bg-white">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${situation.color}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800">{situation.label}</p>
        <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{situation.description}</p>
      </div>
      <div className="flex items-center justify-between mt-1">
        <div className="flex gap-1.5">
          {tags.map((t) => (
            <span key={t} className="text-[10px] text-gray-400 bg-gray-50 rounded-full px-2 py-0.5">
              {t}
            </span>
          ))}
        </div>
        <button
          onClick={onClick}
          className="w-7 h-7 rounded-full bg-brand-500 text-white flex items-center justify-center shrink-0 hover:bg-brand-600 transition-colors"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
