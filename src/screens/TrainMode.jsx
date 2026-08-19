import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { ChevronLeft, Send, X, AlertTriangle, Globe, Sparkles, Loader2 } from "lucide-react";
import { TRAIN_SITUATIONS } from "../data/situations";
import SituationCard from "../components/SituationCard";
import { useAuth } from "../auth/AuthContext";

const API_BASE = "http://localhost:8080";

// 서버가 보내준 구체적인 에러 메시지가 있으면 그걸 보여주고, 없으면(서버 다운 등) 일반 안내를 보여줌
function extractErrorMessage(err, fallback) {
  const serverMessage = err?.response?.data?.error?.message || err?.response?.data?.message;
  return serverMessage || fallback;
}

// 백엔드 TrainService의 COUNTRY_PROFILES와 값이 일치해야 함 (일본/미국/베트남/중국/인도네시아)
const COUNTRIES = [
  { label: "전체 (기본: 일본)", value: "" },
  { label: "일본", value: "일본" },
  { label: "미국", value: "미국" },
  { label: "베트남", value: "베트남" },
  { label: "중국", value: "중국" },
  { label: "인도네시아", value: "인도네시아" },
];

function SituationSelect({ country, setCountry, onPick }) {
  return (
    <div className="flex-1 flex flex-col px-5 md:px-10 py-6">
      <p className="text-lg font-semibold text-gray-900 mb-1">트레이닝 상황 선택</p>
      <p className="text-xs text-gray-400 mb-5 leading-relaxed">
        글로벌 비즈니스 상황에서 자주 겪는 시나리오를 선택해 실전처럼 연습해보세요.
      </p>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-6">
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-500 w-fit">
          <Globe size={13} className="text-gray-400" />
          국가/지역 선택
          <span className="text-gray-300">·</span>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="bg-transparent text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
          >
            {COUNTRIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 text-[11px] text-gray-400 leading-relaxed bg-gray-50 rounded-xl px-3 py-2">
          선택한 국가의 비즈니스 문화와 커뮤니케이션 특징을 반영한 상황별 시뮬레이션을 제공합니다.
        </div>
      </div>

      <p className="text-xs font-semibold text-gray-700 mb-3">상황을 선택하세요</p>
      <div className="grid sm:grid-cols-2 gap-3 mb-5">
        {TRAIN_SITUATIONS.map((s) => (
          <SituationCard key={s.id} situation={s} onClick={() => onPick(s.id)} />
        ))}
      </div>

      <div className="rounded-2xl bg-brand-50 p-4 flex items-start gap-2.5">
        <Sparkles size={15} className="text-brand-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-brand-700 mb-1">상황 기반 맞춤 학습</p>
          <p className="text-[11px] text-brand-500 leading-relaxed">
            실제 비즈니스 상황을 기반으로 AI와 대화하며 문화적 맥락을 자연스럽게 익혀보세요.
          </p>
        </div>
      </div>
    </div>
  );
}

function ChatSession({ situationId, country, onExit }) {
  const meta = TRAIN_SITUATIONS.find((s) => s.id === situationId) || TRAIN_SITUATIONS[0];
  const { recordAnalysis, recordTrainCompleted } = useAuth();

  const [current, setCurrent] = useState(situationId);
  const [sessionId, setSessionId] = useState(null);
  const [context, setContext] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loadingSession, setLoadingSession] = useState(true);
  const [sending, setSending] = useState(false);
  const [hasSentAny, setHasSentAny] = useState(false); // 이 세션에서 메시지를 한 번이라도 보냈는지 ("완료" 판단용)
  const bottomRef = useRef(null);

  // 상황(situationId)이 바뀔 때마다 백엔드에 새 트레이닝 세션을 시작
  useEffect(() => {
    let cancelled = false;

    const startSession = async () => {
      setLoadingSession(true);
      setMessages([]);
      setSessionId(null);
      setHasSentAny(false);
      try {
        const res = await axios.post(`${API_BASE}/api/train/sessions`, {
          situationId: current,
          country: country || "",
        });
        const data = res.data?.data ?? res.data; // 공통 응답 래퍼 유무 모두 대응
        if (cancelled) return;
        setSessionId(data.sessionId);
        setContext(data.context);
        setMessages(data.messages || []);
      } catch (err) {
        console.error("Train session start error:", err);
        if (!cancelled) {
          alert(
            extractErrorMessage(
              err,
              "트레이닝 세션 시작 실패! 백엔드 서버(8080번 포트)가 켜져 있는지 확인하세요."
            )
          );
        }
      } finally {
        if (!cancelled) setLoadingSession(false);
      }
    };

    startSession();
    return () => {
      cancelled = true;
    };
  }, [current, country]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || !sessionId || sending) return;

    setInput("");
    setSending(true);
    try {
      const res = await axios.post(`${API_BASE}/api/train/sessions/${sessionId}/messages`, { text });
      const data = res.data?.data ?? res.data;
      setMessages((prev) => [...prev, data.userMessage, data.aiMessage].filter(Boolean));
      setHasSentAny(true);

      // 트레이닝 메시지 하나도 실제 AI 문화 분석 1건으로 보고 마이페이지 통계에 반영
      if (data.userMessage) {
        const tone = data.userMessage.feedback ? "risk" : "safe";
        recordAnalysis({
          text: data.userMessage.translated || data.userMessage.original || text,
          tag: tone === "risk" ? "위험 표현" : "안전 표현",
          tone,
        });
      }
    } catch (err) {
      console.error("Train message send error:", err);
      alert(
        extractErrorMessage(err, "메시지 전송 실패! 백엔드 서버(8080번 포트)가 켜져 있는지 확인하세요.")
      );
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 세션을 나갈 때, 실제로 메시지를 주고받은 세션이면 "완료한 트레이닝"으로 집계
  const handleExit = () => {
    if (hasSentAny) recordTrainCompleted();
    onExit();
  };

  const feedbackMessages = messages.filter((m) => m.feedback);

  return (
    <div className="flex-1 flex flex-col px-5 md:px-10 py-6">
      <div className="flex items-center justify-between gap-4 mb-1">
        <div className="flex items-center gap-2">
          <button onClick={handleExit} className="text-gray-300 hover:text-gray-500">
            <ChevronLeft size={20} />
          </button>
          <p className="text-lg font-semibold text-gray-900">문화 적응 트레이닝</p>
        </div>
        <button
          onClick={handleExit}
          className="flex items-center gap-1 text-[11px] text-gray-400 border border-gray-200 rounded-full px-3 py-1.5 hover:bg-gray-50 shrink-0"
        >
          <X size={12} /> 세션 종료
        </button>
      </div>
      <p className="text-xs text-gray-400 mb-4">{context || meta.description}</p>

      <div className="flex flex-wrap gap-2 mb-5">
        {TRAIN_SITUATIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setCurrent(s.id)}
            disabled={loadingSession}
            className={`text-xs px-3.5 py-2 rounded-xl border transition-colors disabled:opacity-50 ${
              s.id === current ? "border-brand-500 bg-brand-500 text-white" : "border-gray-200 text-gray-400"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="border border-gray-200 rounded-2xl p-4 flex flex-col gap-4 mb-5">
        <p className="text-[11px] text-gray-400">대화 진행 · 원문 / 번역 동시 표시</p>

        <div className="flex flex-col gap-3 max-h-[420px] overflow-y-auto">
          {loadingSession ? (
            <div className="flex items-center justify-center gap-2 py-8 text-gray-300">
              <Loader2 size={16} className="animate-spin" /> 세션을 준비하고 있어요...
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={`flex flex-col gap-1 ${m.from === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl ${
                    m.from === "user"
                      ? "bg-brand-900 text-white rounded-tr-sm"
                      : "border border-gray-100 text-gray-800 rounded-tl-sm"
                  }`}
                >
                  <p className="text-sm">{m.original}</p>
                  <p className={`text-[11px] mt-1 italic ${m.from === "user" ? "text-brand-200" : "text-gray-400"}`}>
                    {m.translated}
                  </p>
                </div>
              </div>
            ))
          )}
          {sending && (
            <div className="flex items-center gap-2 text-[11px] text-gray-300 pl-1">
              <Loader2 size={12} className="animate-spin" /> 상대가 답장을 작성하고 있어요...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2 pt-3 border-t border-gray-50">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loadingSession || sending}
            placeholder="한국어로 입력하면 자동으로 번역돼 전달돼요..."
            className="flex-1 border border-gray-200 rounded-full h-10 px-4 text-xs text-gray-700 placeholder:text-gray-300 focus:outline-none focus:border-brand-400 disabled:bg-gray-50"
          />
          <button
            onClick={handleSend}
            disabled={loadingSession || sending || !input.trim()}
            className="bg-brand-900 text-white w-10 h-10 rounded-full flex items-center justify-center shrink-0 disabled:bg-gray-300 transition-colors"
          >
            {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">실시간 피드백</p>
        {feedbackMessages.length === 0 ? (
          <p className="text-xs text-gray-300">아직 피드백이 없어요. 메시지를 보내보세요.</p>
        ) : (
          feedbackMessages.map((m, i) => (
            <div key={i} className="flex items-start gap-1.5 text-[11px] text-gray-500 bg-amber-50 rounded-lg px-3 py-2">
              <AlertTriangle size={11} className="text-amber-500 shrink-0 mt-0.5" />
              {m.feedback}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function TrainMode() {
  const [activeSituation, setActiveSituation] = useState(null);
  const [country, setCountry] = useState(""); // 선택한 국가 — 트레이닝 상대방의 언어/역할을 결정

  if (activeSituation) {
    return (
      <ChatSession
        situationId={activeSituation}
        country={country}
        onExit={() => setActiveSituation(null)}
      />
    );
  }
  return <SituationSelect country={country} setCountry={setCountry} onPick={setActiveSituation} />;
}
