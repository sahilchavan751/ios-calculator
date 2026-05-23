import { useState, useCallback } from 'react';

const precedence = {
  '+': 1, '-': 1,
  '×': 2, '÷': 2,
  '^': 3, 'y√x': 3
};

const isOperator = (t) => ['+', '-', '×', '÷', '^', 'y√x'].includes(t);
const isFunction = (t) => ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh', 'ln', 'log10', 'sqrt', 'cbrt', '10^x', 'e^x', '2^x', '1/x', 'x!', 'x^2', 'x^3'].includes(t);

function evaluate(tokens, isRad) {
  if (tokens.length === 0) return 0;
  
  const output = [];
  const operators = [];
  const toRad = (deg) => isRad ? deg : deg * (Math.PI / 180);
  const fromRad = (rad) => isRad ? rad : rad * (180 / Math.PI);

  // 1. Shunting-yard to Postfix
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!isNaN(parseFloat(t)) || t === 'π' || t === 'e' || t === 'Rand') {
      output.push(t);
    } else if (isFunction(t)) {
      operators.push(t);
    } else if (isOperator(t)) {
      while (operators.length > 0 && operators[operators.length - 1] !== '(') {
        const top = operators[operators.length - 1];
        if (isOperator(top) && precedence[top] >= precedence[t]) {
          output.push(operators.pop());
        } else if (isFunction(top)) {
          output.push(operators.pop());
        } else {
          break;
        }
      }
      operators.push(t);
    } else if (t === '(') {
      operators.push(t);
    } else if (t === ')') {
      while (operators.length > 0 && operators[operators.length - 1] !== '(') {
        output.push(operators.pop());
      }
      if (operators.length > 0 && operators[operators.length - 1] === '(') {
        operators.pop();
      }
      if (operators.length > 0 && isFunction(operators[operators.length - 1])) {
        output.push(operators.pop());
      }
    }
  }

  while (operators.length > 0) {
    output.push(operators.pop());
  }

  // 2. Evaluate Postfix
  const stack = [];
  const getVal = (v) => {
    if (v === 'π') return Math.PI;
    if (v === 'e') return Math.E;
    if (v === 'Rand') return Math.random();
    return parseFloat(v);
  };

  const factorial = (n) => {
    if (n < 0 || !Number.isInteger(n)) return NaN;
    if (n === 0) return 1;
    let res = 1;
    for (let i = 1; i <= n; i++) res *= i;
    return res;
  };

  for (const t of output) {
    if (!isNaN(parseFloat(t)) || t === 'π' || t === 'e' || t === 'Rand') {
      stack.push(getVal(t));
    } else if (isOperator(t)) {
      const b = stack.pop();
      const a = stack.pop();
      if (t === '+') stack.push(a + b);
      if (t === '-') stack.push(a - b);
      if (t === '×') stack.push(a * b);
      if (t === '÷') stack.push(a / b);
      if (t === '^') stack.push(Math.pow(a, b));
      if (t === 'y√x') stack.push(Math.pow(a, 1/b)); 
    } else if (isFunction(t)) {
      const a = stack.pop();
      if (t === 'sin') stack.push(Math.sin(toRad(a)));
      if (t === 'cos') stack.push(Math.cos(toRad(a)));
      if (t === 'tan') stack.push(Math.tan(toRad(a)));
      if (t === 'asin') stack.push(fromRad(Math.asin(a)));
      if (t === 'acos') stack.push(fromRad(Math.acos(a)));
      if (t === 'atan') stack.push(fromRad(Math.atan(a)));
      if (t === 'sinh') stack.push(Math.sinh(a));
      if (t === 'cosh') stack.push(Math.cosh(a));
      if (t === 'tanh') stack.push(Math.tanh(a));
      if (t === 'asinh') stack.push(Math.asinh(a));
      if (t === 'acosh') stack.push(Math.acosh(a));
      if (t === 'atanh') stack.push(Math.atanh(a));
      if (t === 'ln') stack.push(Math.log(a));
      if (t === 'log10') stack.push(Math.log10(a));
      if (t === 'sqrt') stack.push(Math.sqrt(a));
      if (t === 'cbrt') stack.push(Math.cbrt(a));
      if (t === '10^x') stack.push(Math.pow(10, a));
      if (t === 'e^x') stack.push(Math.exp(a));
      if (t === '2^x') stack.push(Math.pow(2, a));
      if (t === '1/x') stack.push(1 / a);
      if (t === 'x!') stack.push(factorial(a));
      if (t === 'x^2') stack.push(Math.pow(a, 2));
      if (t === 'x^3') stack.push(Math.pow(a, 3));
    }
  }

  return stack.length === 1 ? stack[0] : NaN;
}

export function useCalculator() {
  const [tokens, setTokens] = useState([]);
  const [currentInput, setCurrentInput] = useState('0');
  const [isSecond, setIsSecond] = useState(false);
  const [isRadians, setIsRadians] = useState(false);
  const [memory, setMemory] = useState(0);
  const [justCalculated, setJustCalculated] = useState(false);
  const [activeOp, setActiveOp] = useState(null);
  const [history, setHistory] = useState([]);

  const getDisplayTokens = () => {
    let t = [...tokens];
    if (currentInput !== '0' && currentInput !== '') {
      t.push(currentInput);
    }
    return t.join(' ');
  };

  const handleNum = useCallback((num) => {
    if (justCalculated) {
      setTokens([]);
      setCurrentInput(num);
      setJustCalculated(false);
    } else {
      if (currentInput === '0') {
        setCurrentInput(num);
      } else {
        setCurrentInput(prev => prev + num);
      }
    }
    setActiveOp(null);
  }, [justCalculated, currentInput]);

  const handleOp = useCallback((op) => {
    let newTokens = [...tokens];
    
    if (currentInput !== '') {
       newTokens.push(currentInput);
       setCurrentInput('');
    }

    if (newTokens.length > 0 && isOperator(newTokens[newTokens.length - 1])) {
       newTokens[newTokens.length - 1] = op;
    } else {
       newTokens.push(op);
    }
    
    setTokens(newTokens);
    setJustCalculated(false);
    setActiveOp(op);
  }, [currentInput, tokens]);

  const handleFunc = useCallback((func) => {
    let newTokens = [...tokens];
    
    // Some functions in standard calculators operate immediately on the input (like x^2, sqrt)
    // In iOS 18 math notes style, it just appends function(
    if (currentInput !== '' && currentInput !== '0') {
      newTokens.push(currentInput);
      newTokens.push('×'); // implicit multiplication
    }
    
    newTokens.push(func);
    newTokens.push('(');
    
    setTokens(newTokens);
    setCurrentInput('');
    setJustCalculated(false);
    setActiveOp(null);
  }, [currentInput, tokens]);

  const handleImmediateFunc = useCallback((func) => {
    // For single-argument postfix functions like x!, x^2, x^3, 1/x
    // Or if we want to apply to current input and resolve it
    if (currentInput !== '') {
      const val = parseFloat(currentInput);
      let res = val;
      if (func === 'x^2') res = Math.pow(val, 2);
      else if (func === 'x^3') res = Math.pow(val, 3);
      else if (func === '1/x') res = 1 / val;
      else if (func === 'x!') {
        let f = 1;
        for (let i = 1; i <= val; i++) f *= i;
        res = f;
      }
      setCurrentInput(res.toString());
      setJustCalculated(true);
    }
  }, [currentInput]);

  const handleConst = useCallback((c) => {
    let newTokens = [...tokens];
    if (currentInput !== '' && currentInput !== '0') {
      newTokens.push(currentInput);
      newTokens.push('×');
    }
    setCurrentInput(c); // 'π' or 'e'
    setJustCalculated(true); // wait, if you type pi, it just replaces the input
  }, [currentInput, tokens]);

  const calculate = useCallback(() => {
    let evalTokens = [...tokens];
    if (currentInput !== '') {
      evalTokens.push(currentInput);
    }
    const result = evaluate(evalTokens, isRadians);
    if (!isNaN(result)) {
      // Format nicely
      let formatted = parseFloat(result.toPrecision(10)).toString();
      
      const exprString = evalTokens.join(' ');
      setHistory(prev => [...prev, { expression: exprString, result: formatted }]);

      setCurrentInput(formatted);
      setTokens([]);
      setJustCalculated(true);
      setActiveOp(null);
    } else {
      setCurrentInput('Error');
      setTokens([]);
      setJustCalculated(true);
      setActiveOp(null);
    }
  }, [currentInput, tokens, isRadians]);

  const clearAll = useCallback(() => {
    setTokens([]);
    setCurrentInput('0');
    setJustCalculated(false);
    setActiveOp(null);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const backspace = useCallback(() => {
    if (justCalculated) return;
    if (currentInput.length > 1) {
      setCurrentInput(prev => prev.slice(0, -1));
    } else if (currentInput.length === 1 && currentInput !== '0') {
      setCurrentInput('0');
    }
  }, [justCalculated, currentInput]);

  const toggleSign = useCallback(() => {
    if (currentInput === '0' || currentInput === '') return;
    if (currentInput.startsWith('-')) {
      setCurrentInput(prev => prev.slice(1));
    } else {
      setCurrentInput(prev => '-' + prev);
    }
  }, [currentInput]);

  const applyPercent = useCallback(() => {
    if (currentInput === '' || currentInput === '0') return;
    setCurrentInput(prev => (parseFloat(prev) / 100).toString());
  }, [currentInput]);

  const handleParen = useCallback((p) => {
    let newTokens = [...tokens];
    if (p === '(') {
      if (currentInput !== '' && currentInput !== '0') {
        newTokens.push(currentInput);
        newTokens.push('×');
      }
      newTokens.push('(');
      setCurrentInput('');
    } else {
      if (currentInput !== '') {
        newTokens.push(currentInput);
      }
      newTokens.push(')');
      setCurrentInput('');
    }
    setTokens(newTokens);
    setJustCalculated(false);
  }, [currentInput, tokens]);

  const memoryAction = useCallback((action) => {
    const val = parseFloat(currentInput) || 0;
    if (action === 'mc') setMemory(0);
    else if (action === 'm+') setMemory(prev => prev + val);
    else if (action === 'm-') setMemory(prev => prev - val);
    else if (action === 'mr') {
      setCurrentInput(memory.toString());
      setJustCalculated(true);
    }
  }, [currentInput, memory]);

  return {
    expression: getDisplayTokens(),
    displayValue: currentInput || '0',
    memory,
    isSecond,
    isRadians,
    activeOp,
    setIsSecond,
    setIsRadians,
    handleNum,
    handleOp,
    handleFunc,
    handleImmediateFunc,
    handleConst,
    calculate,
    clearAll,
    backspace,
    toggleSign,
    applyPercent,
    handleParen,
    memoryAction,
    history,
    clearHistory
  };
}
