import React, { useState, useEffect } from "react";
import NavBar from "./components/NavBar";
import Splash from "./screens/Splash";
import Home from "./screens/Home";
import RealMode from "./screens/RealMode";
import TrainMode from "./screens/TrainMode";
import MyPage from "./screens/MyPage";
import { AuthProvider } from "./auth/AuthContext";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setBooted(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const renderScreen = () => {
    switch (screen) {
      case "real":
        return <RealMode setScreen={setScreen} />;
      case "train":
        return <TrainMode setScreen={setScreen} />;
      case "mypage":
        return <MyPage />;
      default:
        return <Home setScreen={setScreen} />;
    }
  };

  if (!booted) {
    return (
      <div className="min-h-screen flex bg-white">
        <Splash />
      </div>
    );
  }

  return (
    <AuthProvider>
      <div className="min-h-screen flex bg-white">
        <NavBar screen={screen} setScreen={setScreen} />
        <div className="flex-1 flex flex-col min-h-screen bg-white max-w-5xl">{renderScreen()}</div>
      </div>
    </AuthProvider>
  );
}
