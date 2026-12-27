// Shared safe expression parser for Parametr (no eval, no Function constructor).
// Exposes window.ParametrParser with compileExpression and helpers.
(function (global) {
  "use strict";

  const functions = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    sqrt: Math.sqrt, abs: Math.abs, log: Math.log10,
    ln: Math.log, exp: Math.exp, asin: Math.asin,
    acos: Math.acos, atan: Math.atan, floor: Math.floor,
    ceil: Math.ceil, round: Math.round
  };

  function toEnglishDigits(value) {
    return String(value).replace(/[۰-۹٠-٩]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10);
  }

  function compileExpression(source, functionSet) {
    const set = functionSet || functions;
    let text = String(source || "").toLowerCase().replace(/×/g, "*").replace(/÷/g, "/")
      .replace(/[−–]/g, "-").replace(/π/g, "pi").replace(/\s+/g, "");
    text = toEnglishDigits(text);
    if (!text) throw new Error("عبارت خالی است.");
    const tokens = [];
    let i = 0;
    while (i < text.length) {
      const rest = text.slice(i);
      const match = rest.match(/^(?:(\d*\.?\d+(?:e[+-]?\d+)?)|([a-z]+)|([()+\-*/^,]))/i);
      if (!match) throw new Error("نماد ناشناخته در عبارت وجود دارد: " + text[i]);
      tokens.push(match[1] || match[2] || match[3]);
      i += match[0].length;
    }
    const expanded = [];
    const isAtomEnd = (t) => t === ")" || /^(\d|x$|pi$|e$)/.test(t);
    const isAtomStart = (t) => t === "(" || /^(\d|x$|pi$|e$)/.test(t) || Object.prototype.hasOwnProperty.call(set, t);
    for (let j = 0; j < tokens.length; j++) {
      const previous = tokens[j - 1], current = tokens[j];
      if (j > 0 && isAtomEnd(previous) && isAtomStart(current) && !(Object.prototype.hasOwnProperty.call(set, previous) && current === "(")) expanded.push("*");
      expanded.push(current);
    }
    let p = 0;
    const peek = () => expanded[p];
    const take = () => expanded[p++];
    function primary() {
      const token = take();
      if (token === undefined) throw new Error("عبارت کامل نیست.");
      if (token === "(") {
        const value = expression();
        if (take() !== ")") throw new Error("پرانتز بسته وجود ندارد.");
        return value;
      }
      if (/^\d/.test(token)) return () => Number(token);
      if (token === "x") return (x) => x;
      if (token === "pi") return () => Math.PI;
      if (token === "e") return () => Math.E;
      if (Object.prototype.hasOwnProperty.call(set, token)) {
        if (take() !== "(") throw new Error("پس از نام تابع باید پرانتز باز بیاید.");
        const arg = expression();
        if (take() !== ")") throw new Error("پرانتز تابع بسته نشده است.");
        return (x) => set[token](arg(x));
      }
      throw new Error("عبارت یا تابع ناشناخته است: " + token);
    }
    function power() {
      const left = primary();
      if (peek() === "^") {
        take();
        const right = unary();
        return (x) => Math.pow(left(x), right(x));
      }
      return left;
    }
    function unary() {
      if (peek() === "+") { take(); return unary(); }
      if (peek() === "-") { take(); const value = unary(); return (x) => -value(x); }
      return power();
    }
    function term() {
      let left = unary();
      while (peek() === "*" || peek() === "/") {
        const op = take(), right = unary(), old = left;
        left = op === "*" ? (x) => old(x) * right(x) : (x) => old(x) / right(x);
      }
      return left;
    }
    function expression() {
      let left = term();
      while (peek() === "+" || peek() === "-") {
        const op = take(), right = term(), old = left;
        left = op === "+" ? (x) => old(x) + right(x) : (x) => old(x) - right(x);
      }
      return left;
    }
    const result = expression();
    if (p !== expanded.length) throw new Error("بخشی از عبارت قابل خواندن نیست.");
    return result;
  }

  const scientificFunctions = Object.assign({}, functions, {
    sin: (v) => Math.sin(v * Math.PI / 180),
    cos: (v) => Math.cos(v * Math.PI / 180),
    tan: (v) => Math.tan(v * Math.PI / 180),
    asin: (v) => Math.asin(v) * 180 / Math.PI,
    acos: (v) => Math.acos(v) * 180 / Math.PI,
    atan: (v) => Math.atan(v) * 180 / Math.PI
  });

  global.ParametrParser = {
    functions, scientificFunctions, compileExpression, toEnglishDigits
  };
})(window);
