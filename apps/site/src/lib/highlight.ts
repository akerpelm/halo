export type TokenKind = 'comment' | 'string' | 'tag' | 'keyword' | 'call' | 'plain';
export type Token = { kind: TokenKind; text: string };

const KINDS = ['comment', 'string', 'tag', 'keyword', 'call'] as const;

const PATTERN = new RegExp(
  [
    String.raw`((?<!:)\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,
    String.raw`('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|\`(?:\\.|[^\`\\])*\`)`,
    String.raw`((?<!\w)<\/?[A-Za-z][\w.]*)`,
    String.raw`(?<!\.)\b(import|from|export|default|const|let|function|return|async|await|for|of|if|else|new|type|true|false|null)\b`,
    String.raw`\b([A-Za-z_]\w*)(?=\()`,
  ].join('|'),
  'g',
);

const HIGHLIGHTED = /\.(tsx?|css)$/;

export function highlight(code: string, label = ''): Token[] {
  if (!HIGHLIGHTED.test(label)) return [{ kind: 'plain', text: code }];
  const tokens: Token[] = [];
  let end = 0;
  for (const match of code.matchAll(PATTERN)) {
    const kind = KINDS[match.slice(1).findIndex((group) => group !== undefined)] ?? 'plain';
    if (match.index > end) tokens.push({ kind: 'plain', text: code.slice(end, match.index) });
    tokens.push({ kind, text: match[0] });
    end = match.index + match[0].length;
  }
  if (end < code.length) tokens.push({ kind: 'plain', text: code.slice(end) });
  return tokens;
}
