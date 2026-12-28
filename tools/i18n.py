#!/usr/bin/env python3
"""English / Chinese switch, done at build time.

Every string or template literal that contains Chinese is rewritten to
    (__EN ? <english> : <chinese>)
using the dictionary in tools/i18n_en.json ({chinese: english}). __EN is set once at page load
from the saved language (default English), so switching language reloads the page.

  python3 tools/i18n.py extract            -> tools/i18n_todo.json (strings with no translation yet)
  python3 tools/i18n.py js <in> <out>      -> transform one JS/TS file
  python3 tools/i18n.py tree <src> <dst>   -> copy a source tree, transforming .ts/.js files
  python3 tools/i18n.py shell <in> <out>   -> embed the dictionary for the static HTML text

Templates: ${...} parts become {0}, {1}... in the dictionary key; the translation uses the same
placeholders. Object keys ('中文': ...) and case labels are left alone.
"""
import json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DICT = os.path.join(HERE, 'i18n_en.json')
CJK = re.compile(r'[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]')
HAN = re.compile(r'[\u4e00-\u9fff]')
REGEX_PREV = set('(,=:[!&|?{};+-*%<>~^')
KW_BEFORE_REGEX = ('return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'void', 'yield', 'await')


def load():
    try:
        return json.load(open(DICT, encoding='utf-8'))
    except FileNotFoundError:
        return {}


def scan(src):
    """Yield (start, end, kind, parts) for string/template literals.
    kind 's' -> parts = decoded text; kind 't' -> parts = (statics[], exprs_raw[])."""
    i, n = 0, len(src)
    out = []
    last_sig = ''  # last significant char before current position
    last_word = ''
    while i < n:
        c = src[i]
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i)
            i = n if j < 0 else j
            continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2)
            i = n if j < 0 else j + 2
            continue
        if c == '/' and (last_sig in REGEX_PREV or last_sig == '' or last_word in KW_BEFORE_REGEX):
            # regex literal
            j = i + 1; cls = False
            while j < n:
                ch = src[j]
                if ch == '\\': j += 2; continue
                if ch == '[': cls = True
                elif ch == ']': cls = False
                elif ch == '/' and not cls: break
                elif ch == '\n': break
                j += 1
            j += 1
            while j < n and src[j].isalpha(): j += 1
            i = j; last_sig = ')'; last_word = ''
            continue
        if c in '\'"':
            j = i + 1
            while j < n and src[j] != c:
                if src[j] == '\\': j += 2; continue
                if src[j] == '\n': break
                j += 1
            out.append((i, j + 1, 's', src[i + 1:j]))
            i = j + 1; last_sig = c; last_word = ''
            continue
        if c == '`':
            j = i + 1; statics = []; exprs = []; cur = []
            while j < n and src[j] != '`':
                if src[j] == '\\':
                    cur.append(src[j:j + 2]); j += 2; continue
                if src[j] == '$' and j + 1 < n and src[j + 1] == '{':
                    k = j + 2; depth = 1
                    while k < n and depth:
                        ch = src[k]
                        if ch in '\'"`':
                            # skip nested literal
                            q = ch; k += 1
                            while k < n and src[k] != q:
                                if src[k] == '\\': k += 1
                                k += 1
                        elif ch == '{': depth += 1
                        elif ch == '}': depth -= 1
                        k += 1
                    statics.append(''.join(cur)); cur = []
                    exprs.append(src[j + 2:k - 1]); j = k; continue
                cur.append(src[j]); j += 1
            statics.append(''.join(cur))
            out.append((i, j + 1, 't', (statics, exprs)))
            i = j + 1; last_sig = '`'; last_word = ''
            continue
        if c.isalnum() or c in '_$':
            j = i
            while j < n and (src[j].isalnum() or src[j] in '_$'): j += 1
            last_word = src[i:j]; last_sig = 'a'; i = j
            continue
        if not c.isspace():
            last_sig = c; last_word = ''
        i += 1
    return out


def tkey(statics):
    k = statics[0]
    for idx, s in enumerate(statics[1:]):
        k += '{%d}' % idx + s
    return k


def is_key_or_case(src, a, b):
    # next significant char ':' and previous is '{' or ',' (object key), or previous word is case
    j = b
    while j < len(src) and src[j] in ' \t': j += 1
    nxt = src[j] if j < len(src) else ''
    k = a - 1
    while k >= 0 and src[k] in ' \t\n': k -= 1
    prv = src[k] if k >= 0 else ''
    if nxt == ':' and prv in '{,\n':
        return True
    if src[max(0, k - 3):k + 1] == 'case':
        return True
    if prv == '[' and src[j:j + 1] == ']' and False:
        return True
    return False


def literals(src):
    """(key, a, b, kind, data) for every Chinese literal we would translate."""
    res = []
    for a, b, kind, data in scan(src):
        if kind == 's':
            if not HAN.search(data) or is_key_or_case(src, a, b):
                continue
            res.append((data, a, b, kind, data))
        else:
            statics, exprs = data
            if not any(HAN.search(s) for s in statics):
                continue
            res.append((tkey(statics), a, b, kind, data))
    return res


def esc_for(quote, text):
    # text is already in source-escaped form (we never decode), only make sure the quote is escaped
    out = []; i = 0
    while i < len(text):
        ch = text[i]
        if ch == '\\':
            out.append(text[i:i + 2]); i += 2; continue
        if ch == quote: out.append('\\' + quote)
        elif ch == '\n': out.append('\\n')
        else: out.append(ch)
        i += 1
    return ''.join(out)


def transform(src, D, missing=None):
    lits = literals(src)
    pieces = []; pos = 0
    for key, a, b, kind, data in lits:
        en = D.get(key)
        if kind == 's':
            if en is None:
                if missing is not None: missing.add(key)
                continue
            q = src[a]
            pieces.append(src[pos:a])
            pieces.append('(__EN?%s%s%s:%s)' % (q, esc_for(q, en), q, src[a:b]))
            pos = b
        else:
            statics, exprs = data
            exprs_t = [transform(e, D, missing) for e in exprs]
            orig = '`' + statics[0] + ''.join('${' + e + '}' + s for e, s in zip(exprs_t, statics[1:])) + '`'
            if en is None:
                if missing is not None: missing.add(key)
                if exprs_t != exprs:
                    pieces.append(src[pos:a]); pieces.append(orig); pos = b
                continue
            # rebuild english template: replace {i} by ${expr_i}
            def sub(m):
                idx = int(m.group(1))
                return '${' + exprs_t[idx] + '}' if idx < len(exprs_t) else m.group(0)
            en_t = re.sub(r'\{(\d+)\}', sub, esc_for('`', en))
            pieces.append(src[pos:a])
            pieces.append('(__EN?`%s`:%s)' % (en_t, orig))
            pos = b
    pieces.append(src[pos:])
    return ''.join(pieces)


def source_files():
    fs = []
    for d, _, names in os.walk(os.path.join(ROOT, 'src', 'js')):
        fs += [os.path.join(d, x) for x in sorted(names) if x.endswith('.js')]
    for d, _, names in os.walk(os.path.join(ROOT, 'app', 'src')):
        for x in sorted(names):
            if x.endswith('.ts') and x not in ('kfonts.ts', 'kassets.ts', 'env.d.ts', 'cities.ts', 'schools.ts'):
                fs.append(os.path.join(d, x))
    return fs


SHELL_TEXT = re.compile(r'>([^<>]*[\u4e00-\u9fff][^<>]*)<')
SHELL_ATTR = re.compile(r'(?:aria-label|title|placeholder|data-tip)="([^"]*[\u4e00-\u9fff][^"]*)"')


def shell_strings(html):
    body = re.sub(r'<script\b.*?</script>', '', html, flags=re.S)
    body = re.sub(r'<style\b.*?</style>', '', body, flags=re.S)
    out = []
    for m in SHELL_TEXT.finditer(body):
        t = m.group(1).strip()
        if t: out.append(t)
    out += [m.group(1) for m in SHELL_ATTR.finditer(body)]
    return out


def main():
    cmd = sys.argv[1]
    D = load()
    if cmd == 'extract':
        todo = {}
        allk = set()
        for f in source_files():
            src = open(f, encoding='utf-8').read()
            for key, *_ in literals(src):
                allk.add(key)
                if key not in D: todo.setdefault(key, os.path.relpath(f, ROOT))
            miss = set(); transform(src, D, miss)  # also catches literals nested inside ${...}
            for key in miss:
                allk.add(key); todo.setdefault(key, os.path.relpath(f, ROOT))
        sh = open(os.path.join(ROOT, 'src', 'shell.html'), encoding='utf-8').read()
        for t in shell_strings(sh):
            allk.add(t)
            if t not in D: todo.setdefault(t, 'src/shell.html')
        json.dump(todo, open(os.path.join(HERE, 'i18n_todo.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print('keys', len(allk), 'todo', len(todo), 'chars', sum(len(k) for k in todo))
    elif cmd == 'js':
        miss = set()
        s = transform(open(sys.argv[2], encoding='utf-8').read(), D, miss)
        open(sys.argv[3], 'w', encoding='utf-8').write(s)
        if miss: print('untranslated', len(miss), file=sys.stderr)
    elif cmd == 'tree':
        srcd, dst = sys.argv[2], sys.argv[3]
        if os.path.exists(dst): shutil.rmtree(dst)
        shutil.copytree(srcd, dst)
        miss = set()
        for d, _, names in os.walk(dst):
            for x in names:
                if x.endswith('.ts') and x not in ('kfonts.ts', 'kassets.ts', 'cities.ts', 'schools.ts'):
                    p = os.path.join(d, x)
                    t = transform(open(p, encoding='utf-8').read(), D, miss)
                    open(p, 'w', encoding='utf-8').write(t)
        if miss: print('untranslated', len(miss), file=sys.stderr)
    elif cmd == 'shell':
        html = open(sys.argv[2], encoding='utf-8').read()
        sub = {t: D[t] for t in shell_strings(html) if t in D}
        js = '<script>window.__I18N_SHELL=' + json.dumps(sub, ensure_ascii=False).replace('<', '\\u003c') + '</script>'
        html = html.replace('<!--I18N_SHELL-->', js)
        open(sys.argv[3], 'w', encoding='utf-8').write(html)


if __name__ == '__main__':
    main()
