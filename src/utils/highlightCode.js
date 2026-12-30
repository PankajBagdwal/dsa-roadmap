// Fast, zero-dependency, single-pass syntax highlighter tuned to LeetCode Dark+ palette.
// Single-pass tokenization guarantees HTML tags/attributes are never double-replaced.

const JS_KEYWORDS = new Set([
  'function', 'return', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'do',
  'break', 'continue', 'switch', 'case', 'default', 'new', 'of', 'in', 'try', 'catch',
  'finally', 'throw', 'async', 'await', 'class', 'extends', 'import', 'export', 'from',
  'typeof', 'instanceof', 'delete', 'void', 'yield', 'this', 'super',
])

const PY_KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'break', 'continue', 'pass',
  'import', 'from', 'as', 'class', 'try', 'except', 'finally', 'raise', 'with', 'lambda',
  'and', 'or', 'not', 'in', 'is', 'global', 'nonlocal', 'yield', 'async', 'await', 'assert',
])

const CPP_KEYWORDS = new Set([
  'int', 'long', 'short', 'float', 'double', 'char', 'bool', 'void', 'auto', 'const',
  'static', 'struct', 'class', 'public', 'private', 'protected', 'return', 'if', 'else',
  'for', 'while', 'do', 'break', 'continue', 'switch', 'case', 'default', 'using',
  'namespace', 'template', 'typename', 'new', 'delete', 'try', 'catch', 'throw', 'sizeof',
  'inline', 'virtual', 'override', 'explicit', 'typedef', 'size_t', 'unsigned', 'signed',
])

const JAVA_KEYWORDS = new Set([
  'import', 'package', 'public', 'private', 'protected', 'class', 'interface', 'extends',
  'implements', 'static', 'final', 'void', 'int', 'long', 'short', 'double', 'float',
  'char', 'boolean', 'byte', 'new', 'return', 'if', 'else', 'for', 'while', 'do', 'break',
  'continue', 'switch', 'case', 'default', 'try', 'catch', 'finally', 'throw', 'throws',
  'this', 'super', 'instanceof', 'abstract', 'enum',
])

const LITERALS = new Set([
  'true', 'false', 'null', 'undefined', 'NaN', 'Infinity',
  'True', 'False', 'None', 'nullptr',
])

const TYPES_AND_BUILTINS = new Set([
  // JS
  'Map', 'Set', 'Array', 'Object', 'String', 'Number', 'Boolean', 'Math', 'JSON',
  'console', 'Infinity', 'RegExp', 'Error', 'Promise', 'readLine', 'input',
  // Python
  'sys', 'stdin', 'print', 'len', 'range', 'list', 'dict', 'set', 'tuple', 'str',
  'int', 'float', 'max', 'min', 'sum', 'abs', 'sorted', 'enumerate', 'zip', 'map',
  // C++
  'std', 'cout', 'cin', 'cerr', 'endl', 'string', 'vector', 'unordered_map', 'unordered_set',
  'map', 'set', 'stack', 'queue', 'priority_queue', 'deque', 'pair', 'stringstream',
  'getline', 'sort', 'INT_MAX', 'INT_MIN', 'ios', 'ios_base',
  // Java
  'Scanner', 'System', 'Arrays', 'Collections', 'List', 'ArrayList', 'LinkedList',
  'HashMap', 'HashSet', 'TreeMap', 'Deque', 'ArrayDeque', 'PriorityQueue', 'Integer',
  'Long', 'Double', 'Character', 'StringBuilder', 'Main',
])

function getKeywordSet(language) {
  if (language === 'python') return PY_KEYWORDS
  if (language === 'cpp') return CPP_KEYWORDS
  if (language === 'java') return JAVA_KEYWORDS
  return JS_KEYWORDS
}

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

const TOKEN_PATTERNS = {
  python: /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)(?=\s*\()?|([=+\-*/%<>!&|^~?:;,.(){}\[\]]+)/g,
  default: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^\s*#\s*[a-zA-Z_]+)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)(?=\s*\()?|([=+\-*/%<>!&|^~?:;,.(){}\[\]]+)/gm,
}

export function highlightToHtml(code, language = 'javascript') {
  const src = String(code ?? '')
  const keywords = getKeywordSet(language)
  const isPy = language === 'python'
  const re = new RegExp(
    isPy ? TOKEN_PATTERNS.python.source : TOKEN_PATTERNS.default.source,
    isPy ? 'g' : 'gm'
  )

  let out = ''
  let lastIdx = 0
  let match

  while ((match = re.exec(src)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtml(src.slice(lastIdx, match.index))
    }

    const full = match[0]
    if (isPy) {
      const [, comment, str, num, ident, op] = match
      if (comment) {
        out += `<span class="tok-comment">${escapeHtml(comment)}</span>`
      } else if (str) {
        out += `<span class="tok-string">${escapeHtml(str)}</span>`
      } else if (num) {
        out += `<span class="tok-number">${escapeHtml(num)}</span>`
      } else if (ident) {
        const nextChar = src[re.lastIndex]
        const followedByParen = src.slice(re.lastIndex).match(/^\s*\(/)
        if (LITERALS.has(ident)) {
          out += `<span class="tok-number">${escapeHtml(ident)}</span>`
        } else if (keywords.has(ident)) {
          out += `<span class="tok-keyword">${escapeHtml(ident)}</span>`
        } else if (TYPES_AND_BUILTINS.has(ident)) {
          out += `<span class="tok-type">${escapeHtml(ident)}</span>`
        } else if (followedByParen && nextChar !== undefined) {
          out += `<span class="tok-func">${escapeHtml(ident)}</span>`
        } else {
          out += escapeHtml(ident)
        }
      } else if (op) {
        out += `<span class="tok-op">${escapeHtml(op)}</span>`
      } else {
        out += escapeHtml(full)
      }
    } else {
      const [, comment, preproc, str, num, ident, op] = match
      if (comment) {
        out += `<span class="tok-comment">${escapeHtml(comment)}</span>`
      } else if (preproc) {
        out += `<span class="tok-preproc">${escapeHtml(preproc)}</span>`
      } else if (str) {
        out += `<span class="tok-string">${escapeHtml(str)}</span>`
      } else if (num) {
        out += `<span class="tok-number">${escapeHtml(num)}</span>`
      } else if (ident) {
        const followedByParen = /^\s*\(/.test(src.slice(re.lastIndex))
        if (LITERALS.has(ident)) {
          out += `<span class="tok-number">${escapeHtml(ident)}</span>`
        } else if (keywords.has(ident)) {
          out += `<span class="tok-keyword">${escapeHtml(ident)}</span>`
        } else if (TYPES_AND_BUILTINS.has(ident)) {
          out += `<span class="tok-type">${escapeHtml(ident)}</span>`
        } else if (followedByParen) {
          out += `<span class="tok-func">${escapeHtml(ident)}</span>`
        } else {
          out += escapeHtml(ident)
        }
      } else if (op) {
        out += `<span class="tok-op">${escapeHtml(op)}</span>`
      } else {
        out += escapeHtml(full)
      }
    }

    lastIdx = re.lastIndex
  }

  if (lastIdx < src.length) {
    out += escapeHtml(src.slice(lastIdx))
  }

  // Trailing newline keeps <pre> scroll height identical to <textarea>
  if (src.endsWith('\n')) out += ' '
  return out
}
