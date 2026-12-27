# Parametr Expression Parser

Shared parser in `assets/js/parser.js`. No `eval` or `Function` constructor.

## API
- `window.ParametrParser.compileExpression(source, functionSet?)` returns a function `(x) => number`.
- `window.ParametrParser.functions` default math functions (radians).
- `window.ParametrParser.scientificFunctions` degree-based trig for calculator.
- `window.ParametrParser.toEnglishDigits(value)` converts Persian/Arabic digits.

## Supported syntax
Numbers, variables `x`, constants `pi`, `e`, operators `+ - * / ^`, functions sin, cos, tan, sqrt, abs, log, ln, exp, asin, acos, atan, floor, ceil, round, parentheses, implicit multiplication.

## Safety
Input is tokenized by regex; unknown tokens throw. No code execution.
