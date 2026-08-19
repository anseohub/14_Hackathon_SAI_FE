import React, { useState } from "react";
import axios from "axios";
import { ChevronLeft, Languages, AlertTriangle, Smile, Copy, Globe, Loader2, Volume2, VolumeX } from "lucide-react";
import { REAL_MODE_INFO } from "../data/situations";
import { useAuth } from "../auth/AuthContext";

// 지원할 언어 및 대응되는 문화권 목록
const TARGET_LANGUAGES = [
  { label: "영어 (미국)", code: "EN-US", culture: "US" },
  { label: "영어 (영국)", code: "EN-GB", culture: "GB" },
  { label: "일본어", code: "JA", culture: "JP" },
  { label: "중국어", code: "ZH", culture: "CN" },
  { label: "한국어", code: "KO", culture: "KR" },
];

// DeepL 언어 코드를 Web Speech API 언어 로케일 포맷으로 매핑
const getSpeechLangCode = (code) => {
  if (!code) return "en-US";
  const upper = code.toUpperCase();
  const map = {
    "EN-US": "en-US",
    "EN-GB": "en-GB",
    JA: "ja-JP",
    ZH: "zh-CN",
    KO: "ko-KR",
  };
  return map[upper] || "en-US";
};

function InfoCard({ tone, title, points }) {
  const isWarn = tone === "warn";
  return (
    <div className={`rounded-2xl p-4 flex flex-col gap-2 ${isWarn ? "bg-amber-50" : "bg-brand-50"}`}>
      <p className={`text-sm font-semibold flex items-center gap-1.5 ${isWarn ? "text-amber-700" : "text-brand-700"}`}>
        {isWarn ? <AlertTriangle size={14} /> : null}
        {title}
      </p>
      <ul className="flex flex-col gap-1.5">
        {points.map((p, i) => (
          <li key={i} className={`text-xs leading-relaxed ${isWarn ? "text-amber-600" : "text-brand-600"}`}>
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

function InputPhase({ text, setText, targetLang, setTargetLang, onAnalyze, isLoading }) {
  return (
    <div className="flex-1 flex flex-col px-5 md:px-10 py-6">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <p className="text-lg font-semibold text-gray-900">메시지 사전 검토</p>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            보내기 전, 문장의 문화적 뉘앙스를 확인하고 더 좋은 표현으로 다듬어보세요.
          </p>
        </div>
        <button
          onClick={onAnalyze}
          disabled={isLoading || !text.trim()}
          className="flex items-center gap-1 bg-brand-900 text-white text-xs font-medium rounded-full px-4 py-2.5 hover:bg-brand-700 transition-colors shrink-0 disabled:bg-gray-300"
        >
          {isLoading ? <Loader2 size={13} className="animate-spin" /> : "분석하기"}
          {!isLoading && <ChevronLeft size={13} className="rotate-180" />}
        </button>
      </div>

      <div className="border border-gray-200 rounded-2xl p-4 flex flex-col gap-3 mb-4">
        {/* 언어 선택 드롭다운 UI */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
          <p className="text-xs text-gray-400">검토할 문장을 입력해주세요</p>
          <div className="flex items-center gap-2">
            <Languages size={14} className="text-brand-500" />
            <span className="text-xs text-gray-500 font-medium">번역할 언어:</span>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="text-xs font-medium bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1 text-gray-700 focus:outline-none focus:border-brand-500"
            >
              {TARGET_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="예) 이번 제안서 당장 내일까지 검토 부탁드립니다."
          className="text-sm text-gray-700 leading-relaxed resize-none focus:outline-none placeholder:text-gray-300"
        />

        <div className="flex items-center justify-between border-t border-gray-50 pt-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <Globe size={12} /> 입력 언어 자동 감지
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-gray-300">{text.length}/500</span>
            <button
              onClick={onAnalyze}
              disabled={isLoading || !text.trim()}
              className="bg-brand-500 text-white text-xs font-medium rounded-full px-4 py-1.5 hover:bg-brand-600 transition-colors disabled:bg-gray-300 flex items-center gap-1"
            >
              {isLoading && <Loader2 size={12} className="animate-spin" />}
              {isLoading ? "분석 중..." : "분석하기"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mb-4">
        <InfoCard tone="info" title="이런 점을 분석해요" points={REAL_MODE_INFO.analyzePoints} />
        <InfoCard tone="warn" title="주의해주세요" points={REAL_MODE_INFO.cautionPoints} />
      </div>

      <div className="rounded-2xl bg-gray-50 p-4">
        <p className="text-xs font-semibold text-gray-700 mb-1">💡 활용 팁</p>
        <p className="text-xs text-gray-400 leading-relaxed">{REAL_MODE_INFO.tip}</p>
      </div>
    </div>
  );
}

function ResultPhase({ resultData, targetLang, selectedLangLabel, onBack }) {
  const [activeRisk, setActiveRisk] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false); // 음성 재생 상태
  const { recordCorrectionApplied } = useAuth();

  const data = resultData.data;
  const details = data.details || [];
  const primaryDetail = details[activeRisk] || {};

  // 스피커 버튼 클릭 핸들러 (TTS 기능)
  const handleSpeak = (textToSpeak) => {
    if (!("speechSynthesis" in window)) {
      alert("이 브라우저는 음성 재생(TTS) 기능을 지원하지 않습니다.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = getSpeechLangCode(targetLang);
    utterance.rate = 0.9;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // 추천 수정 표현을 복사(적용)하면 "수정률" 통계에 반영
  const handleCopySuggestion = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(primaryDetail.suggestion);
    recordCorrectionApplied();
  };

  return (
    <div className="flex-1 flex flex-col px-5 md:px-10 py-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="text-gray-300 hover:text-gray-500">
            <ChevronLeft size={20} />
          </button>
          <p className="text-lg font-semibold text-gray-900">메시지 사전 검토 결과</p>
        </div>
        <button
          onClick={onBack}
          className="bg-brand-900 text-white text-xs font-medium rounded-full px-4 py-2.5 hover:bg-brand-700 transition-colors shrink-0"
        >
          다시 분석하기
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* 좌측: 원문 / 번역 */}
        <div className="border border-gray-200 rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-xs text-gray-400">입력한 원문</p>
            <p className="text-sm leading-relaxed text-gray-700">{data.originalText}</p>
          </div>

          <div className="border-t border-gray-100 pt-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <Languages size={11} /> 상대가 실제로 받는 번역문 ({selectedLangLabel})
              </p>

              {/* 스피커 버튼 추가 */}
              <button
                onClick={() => handleSpeak(data.translatedText)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-brand-600"
                title="음성으로 듣기"
              >
                {isSpeaking ? (
                  <VolumeX size={16} className="text-red-500 animate-pulse" />
                ) : (
                  <Volume2 size={16} />
                )}
              </button>
            </div>
            <p className="text-sm leading-relaxed text-gray-800 font-medium">{data.translatedText}</p>
          </div>
        </div>

        {/* 우측: AI 분석 결과 */}
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-gray-500">AI 문화적 뉘앙스 분석 결과</p>

          <div className="rounded-2xl bg-amber-50 p-4 flex flex-col gap-1.5">
            <p className="text-sm font-semibold text-amber-700 flex items-center gap-1.5">
              <AlertTriangle size={14} /> 위험 표현 감지 (위험도: {data.overallRiskLevel})
            </p>
            <p className="text-xs text-amber-600 leading-relaxed">
              {primaryDetail.reason || "특별한 위험 표현이 감지되지 않았습니다."}
            </p>
          </div>

          {primaryDetail.suggestion && (
            <div className="rounded-2xl bg-brand-50 p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-brand-700 flex items-center gap-1.5">
                  <Smile size={14} /> 추천 수정 표현
                </p>
                <div className="flex items-center gap-1">
                  {/* 추천 표현 듣기 버튼 */}
                  <button
                    onClick={() => handleSpeak(primaryDetail.suggestion)}
                    className="p-1 rounded-full hover:bg-brand-100 text-brand-500 hover:text-brand-700 transition-colors"
                    title="추천 표현 음성으로 듣기"
                  >
                    <Volume2 size={14} />
                  </button>

                  {/* 복사 버튼 */}
                  <button
                    onClick={handleCopySuggestion}
                    className="p-1 rounded-full hover:bg-brand-100 text-brand-400 hover:text-brand-600 transition-colors"
                    title="복사하기"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
              <div>
                <p className="text-sm text-brand-800 font-medium leading-relaxed">{primaryDetail.suggestion}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RealMode() {
  const [phase, setPhase] = useState("input");
  const [text, setText] = useState("");
  const [targetLang, setTargetLang] = useState("EN-US");
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const { recordAnalysis } = useAuth();

  const handleAnalyze = async () => {
    if (!text.trim()) return;

    const selectedLangObj = TARGET_LANGUAGES.find((item) => item.code === targetLang);
    const cultureCode = selectedLangObj ? selectedLangObj.culture : "US";

    setIsLoading(true);
    try {
      const response = await axios.post("http://localhost:8080/api/analysis/run", {
        sessionId: "session_user_01",
        cultureCode: cultureCode,
        text: text,
        targetLang: targetLang
      });

      if (response.data.success) {
        setAnalysisResult(response.data);
        setPhase("result");

        // 실제 분석 결과를 마이페이지 활동 통계/최근 분석 기록에 반영
        const level = response.data.data?.overallRiskLevel;
        const tone = level && level !== "LOW" ? "risk" : "safe";
        recordAnalysis({
          text: response.data.data?.originalText || text,
          tag: tone === "risk" ? "위험 표현" : "안전 표현",
          tone,
        });
      } else {
        alert("분석 실패: " + response.data.message);
      }
    } catch (error) {
      console.error("API Error:", error);
      alert("백엔드 서버 연결 실패! 백엔드 서버(8080번 포트)가 켜져 있는지 확인하세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedLangObj = TARGET_LANGUAGES.find((item) => item.code === targetLang);

  if (phase === "result" && analysisResult) {
    return (
      <ResultPhase
        resultData={analysisResult}
        targetLang={targetLang}
        selectedLangLabel={selectedLangObj ? selectedLangObj.label : targetLang}
        onBack={() => setPhase("input")}
      />
    );
  }

  return (
    <InputPhase
      text={text}
      setText={setText}
      targetLang={targetLang}
      setTargetLang={setTargetLang}
      onAnalyze={handleAnalyze}
      isLoading={isLoading}
    />
  );
}
