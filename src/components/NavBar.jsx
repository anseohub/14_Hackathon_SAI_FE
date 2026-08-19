import React from "react";
import { Home, Sparkles, MessagesSquare, User } from "lucide-react";
import Logo from "./Logo";

const NAV_ITEMS = [
  { id: "home", label: "홈", icon: Home },
  { id: "real", label: "분석", icon: Sparkles },
  { id: "train", label: "트레이닝", icon: MessagesSquare },
  { id: "mypage", label: "마이페이지", icon: User },
];

export default function NavBar({ screen, setScreen }) {
  return (
    <nav className="w-16 md:w-56 shrink-0 flex flex-col py-6 px-2 md:px-4 bg-white border-r border-gray-100 sticky top-0 min-h-screen md:h-screen">
      <div className="flex items-center px-2 mb-6">
        <Logo className="text-xl md:text-2xl text-brand-600" />
      </div>

      <div className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`flex items-center justify-center md:justify-start gap-2.5 px-2 md:px-3 py-2.5 rounded-xl transition-colors ${
                active ? "bg-brand-50 text-brand-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              }`}
            >
              <Icon size={17} strokeWidth={active ? 2.4 : 2} />
              <span className="hidden md:inline text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
