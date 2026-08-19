import React from "react";
import GlobeGraphic from "../components/GlobeGraphic";
import Logo from "../components/Logo";

export default function Splash() {
  return (
    <div className="flex-1 flex justify-center bg-white">
      <div className="w-full max-w-md min-h-screen flex flex-col items-center justify-center gap-8 px-6">
        <div className="flex flex-col items-center">
          <Logo className="text-6xl md:text-7xl text-brand-600" />
          <p className="text-xs text-gray-400 mt-3 text-center leading-relaxed">
            문화의 차이를 이해하고,
            <br />
            더 정확하게 소통하세요.
          </p>
        </div>

        <div className="w-40 h-1 bg-gray-100 rounded-full overflow-hidden">
          <div className="w-1/3 h-full bg-brand-500 animate-pulse" />
        </div>

        <GlobeGraphic className="w-56 h-56 md:w-64 md:h-64" />
      </div>
    </div>
  );
}
