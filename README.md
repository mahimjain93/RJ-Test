# React Calculator

A calculator built with React and Vite.

![Screenshot](screenshot.png)

## Features

- **Calculator:** keypad with digits, `+ − × ÷ % ^`, brackets, clear and backspace. You can also type an expression and press Enter. Follows normal operator precedence and supports negative numbers.
- **Quick Calculation Form:** enter two numbers, choose an operation, and click Calculate.
- **History:** the last 10 calculations. Click one to reuse its result.
- Clear error messages for division by zero, unmatched brackets and incomplete expressions.
- Expressions are parsed by a small built-in evaluator (`src/evaluate.js`); nothing is run with `eval`.

## Run locally

```bash
npm install
npm run dev
```

Build for production with `npm run build`.
