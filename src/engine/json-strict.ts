// draft §1: a document in which any JSON object has duplicate keys is invalid as a whole.
export function parseStrict(text: string): unknown {
  const value = JSON.parse(text); // syntax first; the scan below can then assume valid JSON
  const stack: (Set<string> | null)[] = []; // a Set per open object, null per open array
  const token = /"(?:\\.|[^"\\])*"|[{}[\]]/g;
  for (let m = token.exec(text); m; m = token.exec(text)) {
    const t = m[0];
    if (t === "{") stack.push(new Set());
    else if (t === "[") stack.push(null);
    else if (t === "}" || t === "]") stack.pop();
    else {
      const keys = stack[stack.length - 1];
      let i = token.lastIndex;
      while (/\s/.test(text[i] ?? "")) i++;
      if (keys && text[i] === ":") {
        const key = JSON.parse(t) as string;
        if (keys.has(key)) throw new Error(`duplicate key ${JSON.stringify(key)}`);
        keys.add(key);
      }
    }
  }
  return value;
}
