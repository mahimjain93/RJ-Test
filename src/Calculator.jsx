import { useState } from 'react';
import { evaluate } from './evaluate.js';

const KEYS = [
  ['C', '(', ')', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '^'],
];

const OPERATIONS = [
  { value: '+', label: 'Addition (+)' },
  { value: '-', label: 'Subtraction (−)' },
  { value: '×', label: 'Multiplication (×)' },
  { value: '÷', label: 'Division (÷)' },
  { value: '%', label: 'Modulus (%)' },
  { value: '^', label: 'Power (^)' },
];

export default function Calculator() {
  // Free-form expression calculator
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  // Two-number form calculator
  const [form, setForm] = useState({ a: '', b: '', op: '+' });
  const [formResult, setFormResult] = useState(null);
  const [formError, setFormError] = useState('');

  const calculate = (expr) => {
    try {
      const value = evaluate(expr);
      setResult(value);
      setError('');
      setHistory((h) => [{ expr, value }, ...h].slice(0, 10));
    } catch (e) {
      setResult(null);
      setError(e.message);
    }
  };

  const handleKey = (key) => {
    setError('');
    if (key === 'C') {
      setExpression('');
      setResult(null);
      return;
    }
    setExpression((prev) => prev + key);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    calculate(expression);
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFormError('');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (form.a === '' || form.b === '') {
      setFormError('Please enter both numbers');
      setFormResult(null);
      return;
    }
    const expr = `(${form.a})${form.op}(${form.b})`;
    try {
      const value = evaluate(expr);
      setFormResult({ text: `${form.a} ${form.op} ${form.b}`, value });
      setFormError('');
      setHistory((h) => [{ expr: `${form.a} ${form.op} ${form.b}`, value }, ...h].slice(0, 10));
    } catch (err) {
      setFormResult(null);
      setFormError(err.message);
    }
  };

  return (
    <div className="page">
      <h1>React Calculator</h1>

      <div className="grid">
        {/* Calculator with keypad */}
        <form className="card calculator" onSubmit={handleSubmit}>
          <h2>Calculator</h2>
          <div className="display">
            <input
              type="text"
              aria-label="Expression"
              value={expression}
              onChange={(e) => { setExpression(e.target.value); setError(''); }}
              placeholder="e.g. (12 + 8) × 3"
            />
            <div className={`result ${error ? 'error' : ''}`}>
              {error ? error : result !== null ? `= ${result}` : ' '}
            </div>
          </div>

          <div className="keypad">
            {KEYS.flat().map((key) => (
              <button
                type="button"
                key={key}
                className={
                  key === 'C' ? 'key clear' : /[0-9.]/.test(key) ? 'key' : 'key op'
                }
                onClick={() => handleKey(key)}
              >
                {key}
              </button>
            ))}
            <button
              type="button"
              className="key"
              onClick={() => setExpression((p) => p.slice(0, -1))}
            >
              ⌫
            </button>
            <button type="submit" className="key equals">=</button>
          </div>
        </form>

        {/* Simple form: two numbers + operation */}
        <div className="side">
          <form className="card" onSubmit={handleFormSubmit}>
            <h2>Quick Calculation Form</h2>
            <label>
              First number
              <input type="number" step="any" name="a" value={form.a} onChange={handleFormChange} />
            </label>
            <label>
              Operation
              <select name="op" value={form.op} onChange={handleFormChange}>
                {OPERATIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label>
              Second number
              <input type="number" step="any" name="b" value={form.b} onChange={handleFormChange} />
            </label>
            <button type="submit" className="submit">Calculate</button>
            {formError && <p className="error">{formError}</p>}
            {formResult && (
              <p className="form-result">
                {formResult.text} = <strong>{formResult.value}</strong>
              </p>
            )}
          </form>

          <div className="card">
            <div className="history-head">
              <h2>History</h2>
              {history.length > 0 && (
                <button type="button" className="link" onClick={() => setHistory([])}>
                  Clear
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="muted">No calculations yet.</p>
            ) : (
              <ul className="history">
                {history.map((h, i) => (
                  <li key={i} onClick={() => setExpression(String(h.value))} title="Use this result">
                    <span>{h.expr}</span>
                    <strong>= {h.value}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
