// 실제 API 연동 전까지 사용하는 목데이터.
// AI 분석/트레이닝 응답 엔드포인트가 정해지면 이 파일 대신 fetch 호출로 교체하면 됩니다.

export const REAL_SITUATIONS = [
  {
    id: "negotiation",
    label: "협상·조율",
    sender: "한국",
    receiver: "베트남",
    koPrefix: "이 가격 조건은 ",
    enPrefix: "Regarding this price, ",
    risks: [
      {
        ko: "더 이상 양보하기 어렵습니다.",
        en: "we cannot make any further concessions.",
        title: "일방적 통보로 읽힐 수 있음",
        reason:
          "협상 여지를 완전히 닫는 표현으로 번역되어, 상대가 관계 자체에 대한 불안을 느낄 수 있습니다.",
        fix: {
          ko: "저희 쪽에서 조정 가능한 범위를 먼저 공유드려도 될까요?",
          en: "could we first share what flexibility we do have on our side?",
        },
      },
      {
        ko: "다른 업체를 알아볼 수밖에 없습니다.",
        en: "we'll have no choice but to look at other vendors.",
        title: "위협적으로 해석될 수 있음",
        reason:
          "베트남 비즈니스 관계에서는 관계 지속성을 중시하는 경향이 있어, 직접적 대안 언급이 신뢰 훼손으로 이어질 수 있습니다.",
        fix: {
          ko: "양쪽 모두에 도움이 되는 방향을 함께 찾고 싶습니다.",
          en: "I'd like us to find a direction that works well for both sides.",
        },
      },
    ],
  },
  {
    id: "general",
    label: "일반 업무",
    sender: "한국",
    receiver: "일본",
    koPrefix: "이번 주 진행 상황을 보고드립니다. ",
    enPrefix: "Here is this week's progress update. ",
    risks: [
      {
        ko: "예상보다 작업이 많이 늦어지고 있습니다.",
        en: "The work is significantly behind schedule.",
        title: "구체성 부족으로 신뢰 저하 위험",
        reason:
          "일본 조직 문화에서는 지연 보고 시 원인과 다음 조치가 함께 명시되지 않으면 무책임하게 받아들여질 수 있습니다.",
        fix: {
          ko: "지연 원인은 A이며, 이번 주 내로 B를 완료해 만회하겠습니다.",
          en: "the delay was due to A, and we plan to recover by completing B this week.",
        },
      },
    ],
  },
  {
    id: "casual",
    label: "일상 소통",
    sender: "한국",
    receiver: "미국",
    koPrefix: "이 방향에 대해서는 ",
    enPrefix: "Regarding this direction, ",
    risks: [
      {
        ko: "동의하기 어렵습니다.",
        en: "I don't agree with this.",
        title: "근거 없는 반대로 보일 위험",
        reason:
          "미국 회의 문화에서는 반대 의견에 구체적 근거나 대안이 따라오지 않으면 비생산적으로 여겨질 수 있습니다.",
        fix: {
          ko: "이 방향이 우려되는 지점이 있어 다른 관점을 제안드리고 싶습니다.",
          en: "I have some concerns here and would like to offer another perspective.",
        },
      },
    ],
  },
];

export const REAL_MODE_INFO = {
  analyzePoints: [
    "문화적 맥락에서 오해가 될 수 있는 표현",
    "직접적이거나 강하게 들릴 수 있는 제안",
    "상대방에게 더 긍정적으로 들릴 수 있는 제안",
    "비즈니스 커뮤니케이션 문화 차이",
  ],
  cautionPoints: [
    "분석 결과는 일반적인 문화적 경향을 기반으로 제공됩니다.",
    "실제 상황, 관계, 맥락에 따라 다르게 해석될 수 있어요.",
    "최종 판단은 사용자의 상황에 맞게 결정해주세요.",
  ],
  tip: "짧은 문장보다는 상황을 조금 더 구체적으로 설명해주시면 더 정확한 분석이 가능해요.",
};

export const TRAIN_SITUATIONS = [
  {
    id: "meeting",
    label: "첫 주간 회의 발언",
    description: "새로운 팀에 합류한 후 첫 주간 회의에서 의견을 제시해야 할 때",
    tag: "의견 제시 · 첫인상",
    color: "bg-indigo-50 text-indigo-600",
    icon: "chat",
    context: "입사 첫 주, 진행 상황 공유 회의",
    messages: [
      {
        from: "ai",
        original: "今日は先週の進捗について共有をお願いします。",
        translated: "오늘은 지난주 진행 상황을 공유해 주세요.",
      },
      {
        from: "user",
        original: "それは違うと思います。",
        translated: "그건 아니라고 생각합니다.",
        feedback:
          "단정적 반박 표현이에요. 'それは少し違う視点かもしれません(다른 시각일 수도 있겠어요)'처럼 완곡하게 접근하면 더 안전해요.",
      },
    ],
    feedbackSummary: "전반적으로 명확했지만, 이견 제시 시 완충 표현이 부족했던 순간이 있었습니다.",
    feedbackPoints: [
      "발언 전 짧은 완충 문구가 자연스럽게 받아들여집니다",
      "단정적 반박보다 완곡한 표현이 더 안전할 수 있습니다",
    ],
  },
  {
    id: "peer",
    label: "동료에게 피드백 전달",
    description: "업무 과정에서 동료에게 피드백을 전달해야 할 때",
    tag: "피드백 · 협업",
    color: "bg-emerald-50 text-emerald-600",
    icon: "feedback",
    context: "동료가 작성한 보고서 초안에서 오류를 발견한 상황",
    messages: [
      {
        from: "ai",
        original: "この報告書、確認していただけましたか？",
        translated: "이 보고서, 확인해 주셨나요?",
      },
      {
        from: "user",
        original: "3ページの数字が間違っています。",
        translated: "3페이지 숫자가 틀렸어요.",
        feedback:
          "오류를 지적할 때 결과만 단언하면 다소 딱딱하게 느껴질 수 있어요. 'かもしれません(~일 수도 있어요)'로 여지를 남기면 더 자연스러워요.",
      },
    ],
    feedbackSummary: "문제를 정확히 짚었지만, 동료 관계에서는 지적의 어조를 한 단계 부드럽게 조절하는 연습이 필요합니다.",
    feedbackPoints: [
      "'間違っている'보다 '確認が必要かもしれません' 같은 완곡한 표현이 관계를 덜 상하게 합니다",
      "지적 앞에 작은 칭찬이나 인정을 붙이면 수용도가 높아집니다",
    ],
  },
  {
    id: "boss",
    label: "상사에게 이견 제시",
    description: "상사의 결정이나 의견에 대해 이견을 제시해야 할 때",
    tag: "이견 제시 · 의사 결정",
    color: "bg-amber-50 text-amber-600",
    icon: "alert",
    context: "상사가 제시한 마감 기한이 현실적으로 어렵다고 느껴지는 상황",
    messages: [
      {
        from: "ai",
        original: "この件、来週の月曜までにお願いします。",
        translated: "이 건, 다음 주 월요일까지 부탁드립니다.",
      },
      {
        from: "user",
        original: "月曜までは難しいです。",
        translated: "월요일까지는 어렵습니다.",
        feedback:
          "이유 없이 '어렵다'고만 하면 소극적으로 보일 수 있어요. 구체적 이유와 대안 일정을 함께 제시하면 더 신뢰감 있게 전달됩니다.",
      },
    ],
    feedbackSummary: "거절 의사는 잘 전달했지만, 대안 제시가 없어 소극적인 인상을 줄 수 있었습니다.",
    feedbackPoints: [
      "'難しい'만으로는 이유가 불명확해 보일 수 있습니다",
      "대체 가능한 일정을 함께 제안하면 협조적으로 받아들여집니다",
    ],
  },
  {
    id: "contract",
    label: "계약 조건 협상",
    description: "비즈니스 계약 조건을 협상해야 할 때",
    tag: "협상 · 계약",
    color: "bg-pink-50 text-pink-600",
    icon: "handshake",
    context: "계약 갱신 시점에 조건 변경을 논의하는 화상 회의",
    messages: [
      {
        from: "ai",
        original: "Regarding the renewal terms, we'd like to keep them as they are.",
        translated: "갱신 조건과 관련해서, 기존 그대로 유지하고 싶습니다.",
      },
      {
        from: "user",
        original: "That's not acceptable for us.",
        translated: "저희 쪽에서는 받아들이기 어렵습니다.",
        feedback:
          "'not acceptable'은 협상 결렬 신호로 읽힐 만큼 강한 표현이에요. 구체적 조건과 함께 대안을 제시하면 더 건설적으로 전달됩니다.",
      },
    ],
    feedbackSummary: "입장은 분명히 전달했지만, 협상 테이블을 닫는 어조여서 대안 제시가 함께 필요했습니다.",
    feedbackPoints: [
      "강한 거절보다 구체적 대안과 함께 제시하면 협상이 이어지기 쉽습니다",
      "'difficult'와 같은 완충 표현으로 시작하는 것이 안전합니다",
    ],
  },
];
