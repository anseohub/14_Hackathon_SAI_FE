import React from "react";
import { ChevronRight, Sparkles, MessagesSquare } from "lucide-react";
import GlobeGraphic from "../components/GlobeGraphic";

export default function Home({ setScreen }) {
  return (
    <div className="flex-1 flex flex-col px-6 md:px-12 py-10 md:py-16">
      <div className="flex items-start justify-between gap-6 mb-10">
        <div className="max-w-md">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-snug mb-3">
            더 자연스럽고,
            <br />더 안전한 글로벌 소통
          </h1>
          <p className="text-sm text-gray-400 leading-relaxed">
            언어는 달라도, 문화는 달라도
            <br />
            sai가 도와드려요.
          </p>
        </div>
        <GlobeGraphic className="hidden sm:block w-64 h-64 md:w-80 md:h-80 shrink-0" />
      </div>

      <div className="flex flex-col gap-3 max-w-xl">
        <button
          onClick={() => setScreen("real")}
          className="flex items-center justify-between bg-brand-900 text-white rounded-2xl px-6 py-5 hover:bg-brand-700 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Sparkles size={20} />
            <div className="text-left">
              <p className="text-sm font-semibold">실전 모드</p>
              <p className="text-[11px] text-brand-200 mt-0.5">상황별 메시지 분석</p>
            </div>
          </div>
          <ChevronRight size={18} />
        </button>

        <button
          onClick={() => setScreen("train")}
          className="flex items-center justify-between bg-brand-50 text-brand-900 rounded-2xl px-6 py-5 hover:bg-brand-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessagesSquare size={20} />
            <div className="text-left">
              <p className="text-sm font-semibold">트레이닝 모드</p>
              <p className="text-[11px] text-brand-400 mt-0.5">실전 같은 AI 대화 연습</p>
            </div>
          </div>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
