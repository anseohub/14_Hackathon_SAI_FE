import React, { useState } from "react";
import {
  FileText,
  ShieldCheck,
  Star,
  Flame,
  UserCog,
  Bell,
  Globe,
  Pencil,
  Headphones,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  LogIn,
  LogOut,
  Check,
  X,
} from "lucide-react";
import { useAuth, calcStreak } from "../auth/AuthContext";

const SETTINGS = [
  { icon: UserCog, label: "업무 정보" },
  { icon: Bell, label: "알림 설정" },
  { icon: Globe, label: "언어 및 지역" },
];

/* ── 로그인/회원가입 폼 (비로그인 시 마이페이지 안에서 표시) ── */
function AuthForm() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const result =
      mode === "login" ? login(email, password) : signup(name, email, password);
    if (!result.ok) setError(result.error);
  };

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  const inputClass =
    "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none focus:border-brand-400 transition-colors";

  return (
    <div className="rounded-2xl bg-brand-50/60 p-6 md:p-8 flex flex-col items-center">
      <div className="w-12 h-12 rounded-full bg-brand-500 text-white flex items-center justify-center shrink-0 mb-3">
        <LogIn size={18} />
      </div>
      <p className="text-sm font-semibold text-gray-900">
        {mode === "login" ? "로그인이 필요해요" : "회원가입"}
      </p>
      <p className="text-[11px] text-gray-400 mt-1 mb-5 text-center leading-relaxed">
        {mode === "login"
          ? "로그인하면 내 정보와 활동 내역을 확인할 수 있어요."
          : "이름과 이메일만으로 간단하게 시작해보세요."}
      </p>

      <form onSubmit={submit} className="w-full max-w-xs flex flex-col gap-2.5">
        {mode === "signup" && (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름"
            className={inputClass}
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="이메일"
          className={inputClass}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호"
          className={inputClass}
        />

        {error && <p className="text-[11px] text-rose-500 px-1">{error}</p>}

        <button
          type="submit"
          className="bg-brand-500 text-white text-sm font-medium rounded-xl py-2.5 hover:bg-brand-600 transition-colors mt-1"
        >
          {mode === "login" ? "이메일로 로그인하기" : "가입하고 시작하기"}
        </button>
      </form>

      <button
        onClick={() => switchMode(mode === "login" ? "signup" : "login")}
        className="text-[11px] text-gray-400 hover:text-brand-500 mt-4 transition-colors"
      >
        {mode === "login" ? "아직 계정이 없다면? 회원가입" : "이미 계정이 있다면? 로그인"}
      </button>
    </div>
  );
}

/* ── 프로필 카드 (보기 + 업무 정보 편집) ── */
function ProfileCard() {
  const { user, logout, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    company: "",
    department: "",
    position: "",
    countries: "",
  });

  const startEdit = () => {
    setForm({
      company: user.company || "",
      department: user.department || "",
      position: user.position || "",
      countries: (user.countries || []).join(", "),
    });
    setEditing(true);
  };

  const save = () => {
    updateProfile({
      company: form.company.trim(),
      department: form.department.trim(),
      position: form.position.trim(),
      countries: form.countries
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
    });
    setEditing(false);
  };

  const editInput =
    "w-full bg-white border border-brand-100 rounded-lg px-2 py-1.5 text-xs text-gray-700 placeholder:text-gray-300 focus:outline-none focus:border-brand-400";

  const FIELDS = [
    { key: "company", label: "회사명", placeholder: "예) ABC CORPORATION" },
    { key: "department", label: "부서", placeholder: "예) 글로벌사업팀" },
    { key: "position", label: "직급", placeholder: "예) 대리" },
  ];

  return (
    <div className="rounded-2xl bg-brand-50/60 p-5 flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-brand-500 text-white flex items-center justify-center text-base font-semibold shrink-0">
            {user.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{user.name}</p>
            <p className="text-[11px] text-gray-400">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-x-6 gap-y-2 text-xs md:border-l md:border-brand-100/70 md:pl-6 flex-1">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <p className="text-[10px] text-gray-400">{f.label}</p>
              {editing ? (
                <input
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className={editInput}
                />
              ) : (
                <p className={user[f.key] ? "text-gray-700" : "text-gray-300"}>
                  {user[f.key] || "미입력"}
                </p>
              )}
            </div>
          ))}
        </div>

        <div>
          <p className="text-[10px] text-gray-400 mb-1.5">주요 협업 국가</p>
          {editing ? (
            <input
              value={form.countries}
              onChange={(e) => setForm({ ...form, countries: e.target.value })}
              placeholder="쉼표로 구분 (예: 베트남, 미국)"
              className={editInput}
            />
          ) : (user.countries || []).length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {user.countries.map((c) => (
                <span
                  key={c}
                  className="text-[11px] bg-white text-brand-600 rounded-full px-2.5 py-1 border border-brand-100"
                >
                  {c}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-300">미입력</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-brand-100/70 pt-3">
        {editing ? (
          <>
            <button
              onClick={() => setEditing(false)}
              className="flex items-center gap-1 text-[11px] text-gray-400 border border-gray-200 bg-white rounded-full px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              <X size={11} /> 취소
            </button>
            <button
              onClick={save}
              className="flex items-center gap-1 text-[11px] text-white bg-brand-500 rounded-full px-3 py-1.5 hover:bg-brand-600 transition-colors"
            >
              <Check size={11} /> 저장하기
            </button>
          </>
        ) : (
          <>
            <button
              onClick={startEdit}
              className="flex items-center gap-1 text-[11px] text-brand-500 border border-brand-100 bg-white rounded-full px-3 py-1.5 hover:bg-brand-50 transition-colors"
            >
              <Pencil size={11} /> 업무 정보 수정
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-1 text-[11px] text-gray-400 border border-gray-200 bg-white rounded-full px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              <LogOut size={11} /> 로그아웃
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── 최근 분석 전체 목록 (전체 보기) ── */
function HistoryList({ history, onBack }) {
  return (
    <div className="rounded-2xl border border-gray-100 p-4">
      <div className="flex items-center gap-2 mb-3">
        <button onClick={onBack} className="text-gray-300 hover:text-gray-500">
          <ChevronLeft size={16} />
        </button>
        <p className="text-xs font-semibold text-gray-700">전체 분석 기록 ({history.length}건)</p>
      </div>
      {history.length === 0 ? (
        <p className="text-xs text-gray-300 py-6 text-center">아직 분석 기록이 없어요.</p>
      ) : (
        <div className="flex flex-col gap-2.5 max-h-[420px] overflow-y-auto pr-1">
          {history.map((a, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 border-b border-gray-50 pb-2.5 last:border-b-0"
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-600 leading-relaxed">{a.text}</p>
                <p className="text-[10px] text-gray-300 mt-0.5">
                  {new Date(a.timestamp).toLocaleString("ko-KR")}
                </p>
              </div>
              <span
                className={`text-[10px] rounded-full px-2 py-0.5 shrink-0 ${
                  a.tone === "risk" ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-500"
                }`}
              >
                {a.tag}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyPage() {
  const { user } = useAuth();
  const [showAllHistory, setShowAllHistory] = useState(false);

  const stats = user?.stats;
  const history = user?.history || [];

  const correctionRate =
    stats && stats.riskyDetectedCount > 0
      ? Math.round((stats.correctionAppliedCount / stats.riskyDetectedCount) * 100)
      : 0;

  const STATS = stats
    ? [
        {
          icon: FileText,
          value: String(stats.analyzedCount),
          label: "분석 문장",
          color: "text-brand-500 bg-brand-50",
        },
        {
          icon: ShieldCheck,
          value: `${correctionRate}%`,
          label: "수정률",
          color: "text-emerald-500 bg-emerald-50",
        },
        {
          icon: Star,
          value: String(stats.completedCount),
          label: "완료",
          color: "text-amber-500 bg-amber-50",
        },
        {
          icon: Flame,
          value: String(calcStreak(stats.usageDates)),
          label: "연속 사용일",
          color: "text-rose-500 bg-rose-50",
        },
      ]
    : [];

  return (
    <div className="flex-1 flex flex-col overflow-y-auto">
      <div className="px-5 md:px-10 pt-6 pb-4">
        <p className="text-lg font-semibold text-gray-900">마이페이지</p>
        <p className="text-xs text-gray-400 mt-0.5">내 정보와 활동 내역을 확인하고 서비스를 관리해보세요.</p>
      </div>

      <div className="px-5 md:px-10 flex flex-col gap-4 pb-10">
        {/* 프로필 카드: 로그인 전엔 로그인/회원가입 폼, 로그인 후엔 내 정보 */}
        {user ? <ProfileCard /> : <AuthForm />}

        {user && (
          <>
            {/* 활동 요약 + 최근 분석 */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-gray-100 p-4">
                <p className="text-xs font-semibold text-gray-700 mb-3">내 활동 요약</p>
                <div className="grid grid-cols-4 gap-2">
                  {STATS.map((s) => {
                    const Icon = s.icon;
                    return (
                      <div key={s.label} className="flex flex-col items-center gap-1.5">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
                          <Icon size={16} />
                        </div>
                        <p className="text-sm font-semibold text-gray-800">{s.value}</p>
                        <p className="text-[9px] text-gray-400 text-center leading-tight">{s.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {showAllHistory ? (
                <HistoryList history={history} onBack={() => setShowAllHistory(false)} />
              ) : (
                <div className="rounded-2xl border border-gray-100 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-gray-700">최근 분석</p>
                    <button
                      onClick={() => setShowAllHistory(true)}
                      disabled={history.length === 0}
                      className="text-[10px] text-gray-400 hover:text-brand-500 flex items-center gap-0.5 disabled:text-gray-200 disabled:hover:text-gray-200 transition-colors"
                    >
                      전체 보기 <ChevronRight size={11} />
                    </button>
                  </div>
                  {history.length === 0 ? (
                    <p className="text-xs text-gray-300 py-4 text-center">
                      아직 분석 기록이 없어요. 번역 검토나 트레이닝을 사용해보세요.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {history.slice(0, 3).map((a, i) => (
                        <div key={i} className="flex items-center justify-between gap-2">
                          <p className="text-xs text-gray-600 leading-relaxed flex-1 truncate">{a.text}</p>
                          <span
                            className={`text-[10px] rounded-full px-2 py-0.5 shrink-0 ${
                              a.tone === "risk" ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-500"
                            }`}
                          >
                            {a.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 설정 + 나의 문화 프로필 */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-gray-100 p-2">
                <p className="text-xs font-semibold text-gray-700 px-2 pt-2 pb-1">설정</p>
                <div className="flex flex-col">
                  {SETTINGS.map((s) => {
                    const Icon = s.icon;
                    return (
                      <button
                        key={s.label}
                        className="flex items-center justify-between px-2 py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon size={15} className="text-gray-400" />
                          <span className="text-xs text-gray-700">{s.label}</span>
                        </div>
                        <ChevronRight size={13} className="text-gray-300" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold text-gray-700">나의 문화 프로필</p>
                </div>
                <p className="text-[11px] text-gray-400 mb-3">주로 사용하는 환경과 학습 현황을 확인하세요.</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-brand-50 text-brand-600 rounded-full px-3 py-1.5">한국</span>
                  <ChevronRight size={13} className="text-gray-300" />
                  <span className="text-xs bg-brand-50 text-brand-600 rounded-full px-3 py-1.5">
                    {(user.countries || [])[0] || "미설정"}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 고객센터 */}
        <div className="rounded-2xl bg-gray-50 p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-gray-400 shrink-0">
            <Headphones size={16} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-700">도움이 필요하신가요?</p>
            <p className="text-[10px] text-gray-400 mt-0.5">서비스 이용 중 궁금한 점이 있다면 문의해주세요.</p>
          </div>
          <button className="text-[10px] text-brand-500 flex items-center gap-0.5 shrink-0">
            고객센터 <ExternalLink size={10} />
          </button>
        </div>
      </div>
    </div>
  );
}
