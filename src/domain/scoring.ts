export interface ScoreResult {
  accuracy: number;
  wrongItems: string[];
}

export function normalizeAnswer(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function scoreCloze(expected: string[], actual: string[]): ScoreResult {
  const wrongItems = expected.filter((item, index) => normalizeAnswer(item) !== normalizeAnswer(actual[index] ?? ""));
  return {
    accuracy: expected.length === 0 ? 1 : (expected.length - wrongItems.length) / expected.length,
    wrongItems
  };
}

export function scoreTyping(expected: string, actual: string): ScoreResult {
  const expectedTokens = normalizeAnswer(expected).split(" ");
  const actualTokens = normalizeAnswer(actual).split(" ");
  const wrongItems = expectedTokens.filter((token, index) => token !== actualTokens[index]);
  return {
    accuracy: expectedTokens.length === 0 ? 1 : (expectedTokens.length - wrongItems.length) / expectedTokens.length,
    wrongItems
  };
}
