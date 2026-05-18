import type { CorpusCard, DeepSeekSettings, ReviewQueueItem, TopicNode } from "../domain/types";

type Fetcher = typeof fetch;

interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AiEnhancement {
  chinese: string;
  primaryTopicId: string;
  overlapTopicIds: string[];
  collocations: string[];
  replacements: string[];
  commonErrors: string[];
  usedMock: boolean;
}

interface AiFeedback {
  score: number;
  feedback: string;
  missingPoints: string[];
  improvedAnswer: string;
  usedMock: boolean;
}

interface AiExercise {
  prompt: string;
  answer: string;
  choices: string[];
  explanation: string;
  usedMock: boolean;
}

function mockEnhancement(item: ReviewQueueItem): AiEnhancement {
  return {
    chinese: item.chineseDraft || "远程办公可以减少通勤压力并改善工作生活平衡。",
    primaryTopicId: item.suggestedPrimaryTopicId,
    overlapTopicIds: item.suggestedOverlapTopicIds,
    collocations: ["commuting stress", "work-life balance", "self-discipline"],
    replacements: ["flexible work arrangements", "reduce travel time"],
    commonErrors: ["注意 work-life balance 的连字符和 discipline 拼写。"],
    usedMock: true
  };
}

function mockFeedback(): AiFeedback {
  return {
    score: 78,
    feedback: "核心意思完整，搭配可以更自然。",
    missingPoints: ["self-discipline"],
    improvedAnswer: "Remote work can reduce commuting stress and improve work-life balance.",
    usedMock: true
  };
}

function mockCollocation(card: CorpusCard): AiExercise {
  return {
    prompt: `选择正确搭配：${card.english.replace(card.collocations[0] ?? "commuting stress", "_____")}`,
    answer: card.collocations[0] ?? "commuting stress",
    choices: [card.collocations[0] ?? "commuting stress", "traffic pressure", "road anxiety", "travel nervous"],
    explanation: "commuting stress 是更自然的通勤压力表达。",
    usedMock: true
  };
}

async function callDeepSeekJson<T>(
  settings: DeepSeekSettings,
  messages: DeepSeekMessage[],
  fetcher: Fetcher = fetch
): Promise<T> {
  if (!settings.enabled || !settings.apiKey.trim()) throw new Error("DeepSeek is disabled or API key is empty.");

  const response = await fetcher("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey}`
    },
    body: JSON.stringify({
      model: settings.model || "deepseek-v4-flash",
      messages,
      response_format: { type: "json_object" },
      temperature: 0.3,
      stream: false
    })
  });

  if (!response.ok) throw new Error(`DeepSeek request failed with status ${response.status}.`);

  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("DeepSeek response did not include message content.");
  return JSON.parse(content) as T;
}

export async function enhanceQueueItem(
  item: ReviewQueueItem,
  topics: TopicNode[],
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiEnhancement> {
  if (!settings.enabled || !settings.apiKey) return mockEnhancement(item);

  try {
    const topicList = topics.map((topic) => `${topic.id}:${topic.primaryPath.join("/")}`).join("\n");
    const result = await callDeepSeekJson<Omit<AiEnhancement, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思大作文语料整理助手。只返回 JSON，不要返回解释文字。" },
        {
          role: "user",
          content: `请整理这条语料，返回字段 chinese, primaryTopicId, overlapTopicIds, collocations, replacements, commonErrors。\n可用 topic:\n${topicList}\n语料:${item.englishDraft}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockEnhancement(item);
  }
}

export async function scoreZhToEnAnswer(
  promptChinese: string,
  answer: string,
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiFeedback> {
  if (!settings.enabled || !settings.apiKey) return mockFeedback();

  try {
    const result = await callDeepSeekJson<Omit<AiFeedback, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思写作中译英训练评分助手。只返回 JSON。" },
        {
          role: "user",
          content: `请评价学生答案，返回 score, feedback, missingPoints, improvedAnswer。\n中文:${promptChinese}\n学生英文:${answer}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockFeedback();
  }
}

export async function scoreRewriteAnswer(
  original: string,
  answer: string,
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiFeedback> {
  if (!settings.enabled || !settings.apiKey) return mockFeedback();

  try {
    const result = await callDeepSeekJson<Omit<AiFeedback, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思大作文改写训练反馈助手。只返回 JSON。" },
        {
          role: "user",
          content: `请评价改写答案，返回 score, feedback, missingPoints, improvedAnswer。\n原句:${original}\n改写:${answer}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockFeedback();
  }
}

export async function generateCollocationExercise(
  card: CorpusCard,
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiExercise> {
  if (!settings.enabled || !settings.apiKey) return mockCollocation(card);

  try {
    const result = await callDeepSeekJson<Omit<AiExercise, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思写作搭配测试出题助手。只返回 JSON。" },
        {
          role: "user",
          content: `根据语料生成一道搭配题，返回 prompt, answer, choices, explanation。\n语料:${card.english}\n搭配:${card.collocations.join(", ")}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockCollocation(card);
  }
}
