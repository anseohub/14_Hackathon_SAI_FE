import React, { createContext, useContext, useEffect, useState } from "react";

// ─────────────────────────────────────────────────────────────
// 더미 로그인 컨텍스트 (해커톤용)
// 백엔드 없이 localStorage에 유저 목록/로그인 세션/활동 기록을 저장합니다.
// 실제 API가 붙으면 login/signup/updateProfile 내부만 fetch로 교체하면 됩니다.
// ─────────────────────────────────────────────────────────────

const USERS_KEY = "sai_users";
const SESSION_KEY = "sai_session";

// 시연용 기본 계정 (이메일: sudal@gmail.com / 비밀번호: 1234)
const SEED_USERS = [
  {
    name: "백수달",
    email: "sudal@gmail.com",
    password: "1234",
    company: "ABC CORPORATION",
    department: "글로벌사업팀",
    position: "대리",
    countries: ["베트남", "인도네시아", "미국"],
  },
];

// 활동 통계 기본값 (기존에 저장된 계정에 이 필드가 없으면 채워 넣는다)
function defaultStats() {
  return {
    analyzedCount: 0, // 분석한 문장 수 (RealMode 분석 + TrainMode 메시지 전송 합계)
    riskyDetectedCount: 0, // 위험 표현으로 판정된 횟수 (수정률 계산의 분모)
    correctionAppliedCount: 0, // 추천 수정 표현을 실제로 적용(복사)한 횟수 (수정률 계산의 분자)
    completedCount: 0, // 완료한 트레이닝 세션 수
    usageDates: [], // 서비스를 사용한 날짜 목록 ("YYYY-MM-DD"), 연속 사용일 계산용
  };
}

// 기존 계정 데이터에 stats/history가 없어도 안전하게 기본값을 채워준다 (하위 호환)
function normalizeUser(u) {
  return {
    ...u,
    stats: { ...defaultStats(), ...(u.stats || {}) },
    history: u.history || [], // 최근 분석 기록: { text, tag, tone, timestamp }
  };
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw).map(normalizeUser);
  } catch (e) {
    /* 무시하고 시드로 초기화 */
  }
  const seeded = SEED_USERS.map(normalizeUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// 화면에 노출해도 되는 정보만 추출 (비밀번호 제외)
function toPublicUser(u) {
  const { password, ...rest } = u;
  return rest;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// usageDates(문자열 배열)로부터 "오늘 기준 연속 사용일"을 계산한다.
// 마지막 사용일이 오늘도 어제도 아니면 스트릭이 끊긴 것으로 보고 0을 반환한다.
export function calcStreak(usageDates) {
  if (!usageDates || usageDates.length === 0) return 0;
  const set = new Set(usageDates);
  const oneDay = 24 * 60 * 60 * 1000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let cursor = new Date(today);
  if (!set.has(cursor.toISOString().slice(0, 10))) {
    cursor = new Date(today.getTime() - oneDay);
    if (!set.has(cursor.toISOString().slice(0, 10))) return 0;
  }

  let streak = 0;
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - oneDay);
  }
  return streak;
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // 새로고침해도 로그인 유지
  useEffect(() => {
    try {
      const email = localStorage.getItem(SESSION_KEY);
      if (!email) return;
      const found = loadUsers().find((u) => u.email === email);
      if (found) setUser(toPublicUser(found));
    } catch (e) {
      /* 세션 복원 실패 시 비로그인 상태 유지 */
    }
  }, []);

  const login = (email, password) => {
    const users = loadUsers();
    const found = users.find((u) => u.email === email.trim().toLowerCase());
    if (!found) return { ok: false, error: "가입되지 않은 이메일이에요." };
    if (found.password !== password) return { ok: false, error: "비밀번호가 일치하지 않아요." };
    localStorage.setItem(SESSION_KEY, found.email);
    setUser(toPublicUser(found));
    return { ok: true };
  };

  const signup = (name, email, password) => {
    const users = loadUsers();
    const normalized = email.trim().toLowerCase();
    if (!name.trim()) return { ok: false, error: "이름을 입력해주세요." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))
      return { ok: false, error: "올바른 이메일 형식이 아니에요." };
    if (password.length < 4) return { ok: false, error: "비밀번호는 4자 이상 입력해주세요." };
    if (users.some((u) => u.email === normalized))
      return { ok: false, error: "이미 가입된 이메일이에요." };

    const newUser = normalizeUser({
      name: name.trim(),
      email: normalized,
      password,
      company: "",
      department: "",
      position: "",
      countries: [],
    });
    saveUsers([...users, newUser]);
    localStorage.setItem(SESSION_KEY, newUser.email);
    setUser(toPublicUser(newUser));
    return { ok: true };
  };

  // 마이페이지에서 회사명/부서/직급/협업 국가 추가·수정
  const updateProfile = (fields) => {
    if (!user) return { ok: false, error: "로그인이 필요해요." };
    const users = loadUsers();
    const idx = users.findIndex((u) => u.email === user.email);
    if (idx === -1) return { ok: false, error: "계정을 찾을 수 없어요." };
    users[idx] = { ...users[idx], ...fields };
    saveUsers(users);
    setUser(toPublicUser(users[idx]));
    return { ok: true };
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  // 현재 로그인한 유저 레코드를 updater로 갱신하고 저장 + 컨텍스트 state에도 반영
  const mutateCurrentUser = (updater) => {
    if (!user) return;
    const users = loadUsers();
    const idx = users.findIndex((u) => u.email === user.email);
    if (idx === -1) return;
    const updated = normalizeUser(updater(users[idx]));
    users[idx] = updated;
    saveUsers(users);
    setUser(toPublicUser(updated));
  };

  // RealMode 분석 1건 / TrainMode 메시지 1건이 끝날 때마다 호출한다.
  // tone: "risk" | "safe"
  const recordAnalysis = ({ text, tag, tone }) => {
    mutateCurrentUser((u) => {
      const stats = { ...u.stats };
      stats.analyzedCount += 1;
      if (tone === "risk") stats.riskyDetectedCount += 1;
      const today = todayStr();
      stats.usageDates = stats.usageDates.includes(today)
        ? stats.usageDates
        : [...stats.usageDates, today];

      const entry = { text, tag, tone, timestamp: Date.now() };
      const history = [entry, ...u.history].slice(0, 100); // 최근 100건까지만 보관

      return { ...u, stats, history };
    });
  };

  // RealMode 결과 화면에서 추천 수정 표현을 실제로 복사(적용)했을 때 호출한다.
  const recordCorrectionApplied = () => {
    mutateCurrentUser((u) => ({
      ...u,
      stats: { ...u.stats, correctionAppliedCount: u.stats.correctionAppliedCount + 1 },
    }));
  };

  // TrainMode 트레이닝 세션을 하나 마쳤을 때(메시지를 주고받은 뒤 종료) 호출한다.
  const recordTrainCompleted = () => {
    mutateCurrentUser((u) => ({
      ...u,
      stats: { ...u.stats, completedCount: u.stats.completedCount + 1 },
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        updateProfile,
        recordAnalysis,
        recordCorrectionApplied,
        recordTrainCompleted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth는 AuthProvider 안에서만 사용할 수 있어요.");
  return ctx;
}
