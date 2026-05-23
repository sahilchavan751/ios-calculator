'use client';

import { useState, useEffect, useRef } from 'react';
import { useCalculator } from './hooks/useCalculator';

export default function Home() {
  const {
    expression,
    displayValue,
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
  } = useCalculator();

  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isMobileScientific, setIsMobileScientific] = useState(false);
  const [showMobileHistory, setShowMobileHistory] = useState(false);

  // Swipe detection
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const mouseDownX = useRef(0);

  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isNaN(e.key)) {
        handleNum(e.key);
      } else if (e.key === '.') {
        handleNum('.');
      } else if (e.key === '+') {
        handleOp('+');
      } else if (e.key === '-') {
        handleOp('-');
      } else if (e.key === '*') {
        handleOp('×');
      } else if (e.key === '/') {
        handleOp('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
      } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        clearAll();
      } else if (e.key === 'Backspace') {
        backspace();
      } else if (e.key === '(') {
        handleParen('(');
      } else if (e.key === ')') {
        handleParen(')');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNum, handleOp, calculate, clearAll, backspace, handleParen]);

  if (!mounted) return null;

  // Swipe logic
  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (Math.abs(touchStartX.current - touchEndX.current) > 50) {
      backspace();
    }
  };

  const handleMouseDown = (e) => {
    mouseDownX.current = e.clientX;
  };

  const handleMouseUp = (e) => {
    if (Math.abs(e.clientX - mouseDownX.current) > 50) {
      backspace();
    }
  };

  const getFontSize = (val) => {
    if (val.length <= 6) return '5rem';
    if (val.length <= 9) return '4rem';
    if (val.length <= 12) return '3rem';
    return '2.2rem';
  };

  // Button config and click actions
  const onScientificClick = (key) => {
    if (key.action === 'paren') handleParen(key.value);
    else if (key.action === 'memory') memoryAction(key.value);
    else if (key.action === 'second') setIsSecond(!isSecond);
    else if (key.action === 'rad') setIsRadians(!isRadians);
    else if (key.action === 'const') handleConst(key.value);
    else if (key.action === 'immediateFunc') handleImmediateFunc(key.value);
    else if (key.action === 'op') handleOp(key.value);
    else if (key.action === 'func') {
      let funcVal = key.value;
      if (isSecond) {
        if (key.value === 'sin') funcVal = 'asin';
        else if (key.value === 'cos') funcVal = 'acos';
        else if (key.value === 'tan') funcVal = 'atan';
        else if (key.value === 'sinh') funcVal = 'asinh';
        else if (key.value === 'cosh') funcVal = 'acosh';
        else if (key.value === 'tanh') funcVal = 'atanh';
        else if (key.value === 'e^x') funcVal = 'y^x'; // x^y
        else if (key.value === '10^x') funcVal = '2^x';
        else if (key.value === 'ln') funcVal = 'log2';
      }
      if (funcVal === 'y^x') {
        handleOp('^');
      } else {
        handleFunc(funcVal);
      }
    }
  };

  // Render Helpers
  const renderScientificButtons = () => {
    const keys = [
      { label: '(', action: 'paren', value: '(' },
      { label: ')', action: 'paren', value: ')' },
      { label: 'mc', action: 'memory', value: 'mc' },
      { label: 'mr', action: 'memory', value: 'mr' },
      { label: 'm+', action: 'memory', value: 'm+' },
      { label: 'm-', action: 'memory', value: 'm-' },
      
      { label: '2nd', action: 'second' },
      { label: 'x²', action: 'immediateFunc', value: 'x^2' },
      { label: 'x³', action: 'immediateFunc', value: 'x^3' },
      { label: 'xʸ', action: 'op', value: '^' },
      { label: isSecond ? 'yˣ' : 'eˣ', action: 'func', value: 'e^x' },
      { label: isSecond ? '2ˣ' : '10ˣ', action: 'func', value: '10^x' },
      
      { label: '1/x', action: 'immediateFunc', value: '1/x' },
      { label: '²√x', action: 'func', value: 'sqrt' },
      { label: '³√x', action: 'func', value: 'cbrt' },
      { label: 'ʸ√x', action: 'op', value: 'y√x' },
      { label: isSecond ? 'log₂' : 'ln', action: 'func', value: 'ln' },
      { label: 'log₁₀', action: 'func', value: 'log10' },
      
      { label: 'x!', action: 'immediateFunc', value: 'x!' },
      { label: isSecond ? 'sin⁻¹' : 'sin', action: 'func', value: 'sin' },
      { label: isSecond ? 'cos⁻¹' : 'cos', action: 'func', value: 'cos' },
      { label: isSecond ? 'tan⁻¹' : 'tan', action: 'func', value: 'tan' },
      { label: 'e', action: 'const', value: 'e' },
      { label: 'EE', action: 'num', value: 'e+' },
      
      { label: isRadians ? 'Rad' : 'Deg', action: 'rad' },
      { label: isSecond ? 'sinh⁻¹' : 'sinh', action: 'func', value: 'sinh' },
      { label: isSecond ? 'cosh⁻¹' : 'cosh', action: 'func', value: 'cosh' },
      { label: isSecond ? 'tanh⁻¹' : 'tanh', action: 'func', value: 'tanh' },
      { label: 'π', action: 'const', value: 'π' },
      { label: 'Rand', action: 'const', value: 'Rand' }
    ];

    return keys.map((key, i) => (
      <button
        key={i}
        className={`btn btn-scientific ${key.label === '2nd' && isSecond ? 'active-op' : ''}`}
        onClick={() => onScientificClick(key)}
      >
        {key.label}
      </button>
    ));
  };

  const renderBasicButtons = (isDesktopLayout) => {
    return (
      <>
        {/* Row 1 */}
        <button className="btn btn-light" onClick={clearAll}>
          {displayValue === '0' && expression === '' ? 'AC' : 'C'}
        </button>
        <button className="btn btn-light" onClick={toggleSign}>+/-</button>
        <button className="btn btn-light" onClick={applyPercent}>%</button>
        <button className={`btn btn-orange ${activeOp === '÷' ? 'active-op' : ''}`} onClick={() => handleOp('÷')}>÷</button>

        {/* Row 2 */}
        <button className="btn btn-dark" onClick={() => handleNum('7')}>7</button>
        <button className="btn btn-dark" onClick={() => handleNum('8')}>8</button>
        <button className="btn btn-dark" onClick={() => handleNum('9')}>9</button>
        <button className={`btn btn-orange ${activeOp === '×' ? 'active-op' : ''}`} onClick={() => handleOp('×')}>×</button>

        {/* Row 3 */}
        <button className="btn btn-dark" onClick={() => handleNum('4')}>4</button>
        <button className="btn btn-dark" onClick={() => handleNum('5')}>5</button>
        <button className="btn btn-dark" onClick={() => handleNum('6')}>6</button>
        <button className={`btn btn-orange ${activeOp === '-' ? 'active-op' : ''}`} onClick={() => handleOp('-')}>-</button>

        {/* Row 4 */}
        <button className="btn btn-dark" onClick={() => handleNum('1')}>1</button>
        <button className="btn btn-dark" onClick={() => handleNum('2')}>2</button>
        <button className="btn btn-dark" onClick={() => handleNum('3')}>3</button>
        <button className={`btn btn-orange ${activeOp === '+' ? 'active-op' : ''}`} onClick={() => handleOp('+')}>+</button>

        {/* Row 5 */}
        {!isDesktopLayout ? (
          <button className="mode-toggle" onClick={() => setIsMobileScientific(!isMobileScientific)}>
            {/* Grid layout Toggle Icon */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4V4zM4 10h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4z"/>
            </svg>
          </button>
        ) : null}
        <button className={`btn btn-dark ${isDesktopLayout ? 'btn-zero' : ''}`} onClick={() => handleNum('0')}>0</button>
        <button className="btn btn-dark" onClick={() => handleNum('.')}>.</button>
        <button className="btn btn-orange" onClick={calculate}>=</button>
      </>
    );
  };

  const renderHistoryPanel = () => (
    <div className={`history-panel ${!isDesktop && showMobileHistory ? 'mobile-active' : ''}`}>
      <div className="history-header">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '15px' }}>
          <h2>History</h2>
          {history.length > 0 && (
            <button className="clear-history-btn" onClick={clearHistory}>Clear</button>
          )}
        </div>
        {!isDesktop && (
          <button 
            className="close-history-btn"
            onClick={() => setShowMobileHistory(false)}
            style={{
              background: 'rgba(44, 44, 46, 0.8)', border: 'none', color: '#ffffff', 
              cursor: 'pointer', borderRadius: '50px', padding: '1vh', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        )}
      </div>
      <div className="history-list">
        {history.length === 0 ? (
          <div className="history-empty">No history yet</div>
        ) : (
          history.slice().reverse().map((item, index) => (
            <div key={index} className="history-item">
              <div className="history-expr">{item.expression} =</div>
              <div className="history-res">{item.result}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="app-wrapper">
      {(isDesktop || showMobileHistory) && renderHistoryPanel()}
      <main className="calculator-container" style={{ position: 'relative' }}>
        {!isDesktop && (
          <button 
            className="history-toggle-btn" 
            onClick={() => setShowMobileHistory(!showMobileHistory)}
            style={{
              position: 'absolute',
              top: '3vh',
              right: '4vw',
              background: '#2c2c2e', color: '#ff9f0a', border: 'none', borderRadius: '50px', 
              padding: '1vh 2vh', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
              zIndex: 10
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
            </svg>
            <span style={{ fontSize: '1.8vh', fontWeight: 500 }}>History</span>
          </button>
        )}
        {!isDesktop && (
        <button 
          className="mode-toggle-btn" 
          onClick={() => setIsMobileScientific(!isMobileScientific)}
          style={{
            position: 'absolute',
            top: '3vh',
            left: '4vw',
            background: '#2c2c2e', color: '#ff9f0a', border: 'none', borderRadius: '50px', 
            padding: '1vh 2vh', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
            zIndex: 10
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4V4zM4 10h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4z"/>
          </svg>
          <span style={{ fontSize: '1.8vh', fontWeight: 500 }}>{isMobileScientific ? 'Basic' : 'Scientific'}</span>
        </button>
      )}

      {/* Display Screen */}
      <section
        className="display-area"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      >
        <div className="expression">{expression}</div>
        <div
          className="result"
          style={{ fontSize: getFontSize(displayValue) }}
        >
          {displayValue}
        </div>
      </section>

      {/* Keypad */}
      {isDesktop ? (
        <section className="keypad">
          {/* Row 1 */}
          {renderScientificButtons().slice(0, 6)}
          <button className="btn btn-light" onClick={clearAll}>
            {displayValue === '0' && expression === '' ? 'AC' : 'C'}
          </button>
          <button className="btn btn-light" onClick={toggleSign}>+/-</button>
          <button className="btn btn-light" onClick={applyPercent}>%</button>
          <button className={`btn btn-orange ${activeOp === '÷' ? 'active-op' : ''}`} onClick={() => handleOp('÷')}>÷</button>

          {/* Row 2 */}
          {renderScientificButtons().slice(6, 12)}
          <button className="btn btn-dark" onClick={() => handleNum('7')}>7</button>
          <button className="btn btn-dark" onClick={() => handleNum('8')}>8</button>
          <button className="btn btn-dark" onClick={() => handleNum('9')}>9</button>
          <button className={`btn btn-orange ${activeOp === '×' ? 'active-op' : ''}`} onClick={() => handleOp('×')}>×</button>

          {/* Row 3 */}
          {renderScientificButtons().slice(12, 18)}
          <button className="btn btn-dark" onClick={() => handleNum('4')}>4</button>
          <button className="btn btn-dark" onClick={() => handleNum('5')}>5</button>
          <button className="btn btn-dark" onClick={() => handleNum('6')}>6</button>
          <button className={`btn btn-orange ${activeOp === '-' ? 'active-op' : ''}`} onClick={() => handleOp('-')}>-</button>

          {/* Row 4 */}
          {renderScientificButtons().slice(18, 24)}
          <button className="btn btn-dark" onClick={() => handleNum('1')}>1</button>
          <button className="btn btn-dark" onClick={() => handleNum('2')}>2</button>
          <button className="btn btn-dark" onClick={() => handleNum('3')}>3</button>
          <button className={`btn btn-orange ${activeOp === '+' ? 'active-op' : ''}`} onClick={() => handleOp('+')}>+</button>

          {/* Row 5 */}
          {renderScientificButtons().slice(24, 30)}
          <button className="btn btn-dark btn-zero" onClick={() => handleNum('0')}>0</button>
          <button className="btn btn-dark" onClick={() => handleNum('.')}>.</button>
          <button className="btn btn-orange" onClick={calculate}>=</button>
        </section>
      ) : (
        <section className={`keypad ${isMobileScientific ? 'mobile-scientific-active' : ''}`}>
          {isMobileScientific && (
            <div className="scientific-pad">
              {renderScientificButtons()}
            </div>
          )}
          <div className="basic-pad">
            {renderBasicButtons(true)}
          </div>
        </section>
      )}
      </main>
    </div>
  );
}
