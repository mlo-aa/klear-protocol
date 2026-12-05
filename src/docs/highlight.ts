// Just enough highlighting for TypeScript samples: comments, strings, keywords and numbers.
export type Token = { text: string; kind?: "comment" | "string" | "keyword" | "number" };

const PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|export|const|let|await|async|try|catch|for|of|if|return|type|interface|new|function|null|undefined|true|false)\b|\b(\d+)\b/g;
const KINDS = ["comment", "string", "keyword", "number"] as const;

export function highlight(code: string, lang: string): Token[] {
  if (!/^(ts|tsx|js)$/.test(lang)) return [{ text: code }];
  const tokens: Token[] = [];
  let last = 0;
  for (const match of code.matchAll(PATTERN)) {
    if (match.index > last) tokens.push({ text: code.slice(last, match.index) });
    tokens.push({ text: match[0], kind: KINDS[match.slice(1).findIndex((g) => g !== undefined)] });
    last = match.index + match[0].length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}
