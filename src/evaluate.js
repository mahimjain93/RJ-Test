// Safe math expression evaluator (no eval). Supports + - × ÷ % ^, parentheses,
// decimals and unary minus, with standard operator precedence.

const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3, 'neg': 4 };
const RIGHT_ASSOC = new Set(['^', 'neg']);

function tokenize(expr) {
  const src = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < src.length && /[0-9.]/.test(src[i])) num += src[i++];
      if ((num.match(/\./g) || []).length > 1 || num === '.') {
        throw new Error(`Invalid number "${num}"`);
      }
      tokens.push({ type: 'num', value: parseFloat(num) });
      continue;
    }
    if ('+-*/%^()'.includes(ch)) {
      const prev = tokens[tokens.length - 1];
      const isUnary =
        ch === '-' && (!prev || (prev.type === 'op') || prev.value === '(');
      if (ch === '+' && (!prev || prev.type === 'op' || prev.value === '(')) {
        i++; // unary plus: ignore
        continue;
      }
      tokens.push(
        ch === '(' || ch === ')'
          ? { type: 'paren', value: ch }
          : { type: 'op', value: isUnary ? 'neg' : ch }
      );
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }
  return tokens;
}

function toRPN(tokens) {
  const output = [];
  const stack = [];
  for (const t of tokens) {
    if (t.type === 'num') output.push(t);
    else if (t.type === 'op') {
      while (stack.length) {
        const top = stack[stack.length - 1];
        if (top.type !== 'op') break;
        const higher = PRECEDENCE[top.value] > PRECEDENCE[t.value];
        const equalLeft =
          PRECEDENCE[top.value] === PRECEDENCE[t.value] && !RIGHT_ASSOC.has(t.value);
        if (higher || equalLeft) output.push(stack.pop());
        else break;
      }
      stack.push(t);
    } else if (t.value === '(') stack.push(t);
    else {
      while (stack.length && stack[stack.length - 1].value !== '(') output.push(stack.pop());
      if (!stack.length) throw new Error('Mismatched parentheses');
      stack.pop();
    }
  }
  while (stack.length) {
    const t = stack.pop();
    if (t.type === 'paren') throw new Error('Mismatched parentheses');
    output.push(t);
  }
  return output;
}

function runRPN(rpn) {
  const st = [];
  for (const t of rpn) {
    if (t.type === 'num') { st.push(t.value); continue; }
    if (t.value === 'neg') {
      if (!st.length) throw new Error('Incomplete expression');
      st.push(-st.pop());
      continue;
    }
    if (st.length < 2) throw new Error('Incomplete expression');
    const b = st.pop();
    const a = st.pop();
    switch (t.value) {
      case '+': st.push(a + b); break;
      case '-': st.push(a - b); break;
      case '*': st.push(a * b); break;
      case '/':
        if (b === 0) throw new Error('Cannot divide by zero');
        st.push(a / b); break;
      case '%':
        if (b === 0) throw new Error('Cannot divide by zero');
        st.push(a % b); break;
      case '^': st.push(a ** b); break;
      default: throw new Error(`Unknown operator ${t.value}`);
    }
  }
  if (st.length !== 1) throw new Error('Invalid expression');
  return st[0];
}

export function evaluate(expr) {
  if (!expr.trim()) throw new Error('Enter an expression');
  const result = runRPN(toRPN(tokenize(expr)));
  if (!Number.isFinite(result)) throw new Error('Result is not a finite number');
  // Trim floating-point noise such as 0.1 + 0.2 = 0.30000000000000004
  return parseFloat(result.toPrecision(12));
}
