import type { AppState } from "./types";

const now = "2026-05-19T00:00:00.000Z";

export function createInitialAppState(): AppState {
  return {
    version: 1,
    currentUserId: "student-peter",
    students: [
      {
        userId: "student-a",
        displayName: "Student A",
        roleLabel: "基础档案",
        preferredMinutes: 20,
        dailyGoal: { minutes: 20, reviewCards: 8, zhToEnPrompts: 2, rewritePrompts: 1, collocationPrompts: 1 }
      },
      {
        userId: "student-b",
        displayName: "Student B",
        roleLabel: "进阶档案",
        preferredMinutes: 25,
        dailyGoal: { minutes: 25, reviewCards: 10, zhToEnPrompts: 3, rewritePrompts: 2, collocationPrompts: 2 }
      },
      {
        userId: "student-peter",
        displayName: "Peter",
        roleLabel: "我的档案",
        preferredMinutes: 25,
        dailyGoal: { minutes: 25, reviewCards: 10, zhToEnPrompts: 3, rewritePrompts: 2, collocationPrompts: 2 }
      }
    ],
    topics: [
      { id: "work", label: "工作", level: 1, primaryPath: ["工作"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "work-mode", label: "工作方式", level: 2, parentId: "work", primaryPath: ["工作", "工作方式"], overlapTopicIds: ["civil-life"], aliases: [], status: "system" },
      { id: "remote-work", label: "线上办公", level: 3, parentId: "work-mode", primaryPath: ["工作", "工作方式", "线上办公"], overlapTopicIds: ["technology", "civil-life"], aliases: ["远程办公"], status: "system" },
      { id: "education", label: "教育", level: 1, primaryPath: ["教育"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "learning-quality", label: "学习品质", level: 2, parentId: "education", primaryPath: ["教育", "学习品质"], overlapTopicIds: ["work-ability"], aliases: [], status: "system" },
      { id: "teamwork", label: "团队协作", level: 3, parentId: "learning-quality", primaryPath: ["教育", "学习品质", "团队协作"], overlapTopicIds: ["work-ability", "groups"], aliases: [], status: "system" },
      { id: "government", label: "政府", level: 1, primaryPath: ["政府"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "civil-life", label: "民生", level: 1, primaryPath: ["民生"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "technology", label: "科技", level: 1, primaryPath: ["科技"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "work-ability", label: "工作能力", level: 2, parentId: "work", primaryPath: ["工作", "工作能力"], overlapTopicIds: ["learning-quality"], aliases: [], status: "system" },
      { id: "groups", label: "不同人群", level: 1, primaryPath: ["不同人群"], overlapTopicIds: [], aliases: [], status: "system" }
    ],
    corpusCards: [
      {
        id: "card-remote-work-1",
        userId: "student-peter",
        english: "Remote work can reduce commuting stress and improve work-life balance, but it also requires stronger self-discipline.",
        chinese: "远程办公可以减少通勤压力并改善工作与生活的平衡，但也要求更强的自律。",
        primaryTopicId: "remote-work",
        overlapTopicIds: ["civil-life", "technology"],
        source: "essay-ai",
        mastery: 42,
        argumentUse: "支持线上办公的民生与效率论点",
        collocations: ["commuting stress", "work-life balance", "self-discipline"],
        replacements: ["flexible work arrangements", "reduce travel time"],
        scenario: "Some people believe employees should be allowed to work from home.",
        aiExercises: [],
        difficulty: 3,
        commonErrors: ["work-life balance 前缺少冠词时需看句法", "discipline 拼写错误"],
        updatedAt: now
      },
      {
        id: "card-teamwork-1",
        userId: "student-peter",
        english: "Early exposure to teamwork helps children develop social adaptability and learn how to negotiate with others.",
        chinese: "早期接触团队协作有助于儿童发展社会适应能力，并学习如何与他人协商。",
        primaryTopicId: "teamwork",
        overlapTopicIds: ["groups", "work-ability"],
        source: "upload",
        mastery: 68,
        argumentUse: "支持学校教育中的协作能力培养",
        collocations: ["early exposure", "social adaptability", "negotiate with others"],
        replacements: ["collaborative tasks", "interpersonal skills"],
        scenario: "Schools should teach children how to cooperate.",
        aiExercises: [],
        difficulty: 3,
        commonErrors: ["adaptability 不要写成 adaption ability"],
        updatedAt: now
      },
      {
        id: "card-remote-work-a",
        userId: "student-a",
        english: "Working from home gives employees more control over their schedules.",
        chinese: "居家办公让员工更能掌控自己的时间安排。",
        primaryTopicId: "remote-work",
        overlapTopicIds: ["civil-life"],
        source: "manual-topic",
        mastery: 71,
        argumentUse: "支持灵活工作",
        collocations: ["control over schedules"],
        replacements: ["flexible schedules"],
        scenario: "Flexible working arrangements",
        aiExercises: [],
        difficulty: 2,
        commonErrors: [],
        updatedAt: now
      }
    ],
    reviewQueue: [
      {
        id: "queue-ai-1",
        userId: "student-peter",
        source: "essay-ai",
        englishDraft: "Remote work can reduce commuting stress and improve work-life balance.",
        chineseDraft: "远程办公可以减少通勤压力并改善工作生活平衡。",
        suggestedPrimaryTopicId: "remote-work",
        suggestedOverlapTopicIds: ["civil-life"],
        personalLabels: ["线上办公"],
        argumentUse: "支持远程办公",
        difficulty: 3,
        createdAt: now
      },
      {
        id: "queue-upload-1",
        userId: "student-peter",
        source: "upload",
        englishDraft: "Early exposure to teamwork helps children develop social adaptability.",
        chineseDraft: "早期团队协作经历有助于儿童发展社会适应能力。",
        suggestedPrimaryTopicId: "teamwork",
        suggestedOverlapTopicIds: ["groups"],
        personalLabels: ["团队协作"],
        argumentUse: "支持学校合作任务",
        difficulty: 3,
        createdAt: now
      },
      {
        id: "queue-manual-1",
        userId: "student-peter",
        source: "manual-topic",
        englishDraft: "Governments should allocate resources to preventive healthcare.",
        chineseDraft: "政府应该把资源分配给预防性医疗。",
        suggestedPrimaryTopicId: "government",
        suggestedOverlapTopicIds: ["civil-life"],
        personalLabels: ["公共医疗"],
        argumentUse: "政府责任",
        difficulty: 3,
        createdAt: now
      }
    ],
    practiceSessions: [
      {
        id: "session-remote-work-1",
        userId: "student-peter",
        mode: "timed-cloze",
        topicId: "remote-work",
        corpusCardIds: ["card-remote-work-1"],
        durationSeconds: 420,
        accuracy: 0.52,
        wrongItems: ["commuting stress", "self-discipline"],
        aiFeedback: "线上办公 topic 的搭配掌握不稳定。",
        createdAt: now
      }
    ],
    deepSeekSettings: {
      enabled: false,
      apiKey: "",
      model: "deepseek-v4-flash",
      useCases: {
        corpusExtraction: true,
        topicRecommendation: true,
        exerciseGeneration: true,
        zhToEnFeedback: true,
        rewriteFeedback: true,
        weakTopicExplanation: true
      }
    }
  };
}
