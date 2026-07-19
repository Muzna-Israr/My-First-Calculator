// Simple calculator behavior
const display = document.getElementById('display');
const keys = document.querySelector('.keys');

let current = ''; // the expression shown/edited

function sanitizeForEval(expr){
  // Replace visual symbols with JS equivalents
  return expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-').replace(/,+/g, '.');
}

function updateDisplay(){
  display.value = current || '0';
}

function clearAll(){
  current = '';
  updateDisplay();
}

function backspace(){
  current = current.slice(0, -1);
  updateDisplay();
}

function appendValue(val){
  // Basic input rules to avoid invalid repeating operators
  const last = current.slice(-1);
  if (val === '.' && last === '.') return;
  // if user types operator after operator, replace it (allow negative number at start)
  if (/[+\-*/]/.test(val) && /[+\-*/]$/.test(last)) {
    current = current.slice(0,-1) + val;
  } else {
    current += val;
  }
  updateDisplay();
}

function calculate(){
  if (!current) return;
  try{
    const safe = sanitizeForEval(current);
    // Use Function instead of eval for slightly improved scoping
    const result = Function(`"use strict"; return (${safe})`)();
    // avoid showing long floats with rounding
    current = (typeof result === 'number' && !Number.isInteger(result))
      ? parseFloat(result.toFixed(12)).toString()
      : String(result);
  } catch(e){
    current = 'Error';
  }
  updateDisplay();
}

keys.addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if (!btn) return;
  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if (action === 'clear') return clearAll();
  if (action === 'backspace') return backspace();
  if (action === 'equals') return calculate();
  if (value) {
    appendValue(value);
  }
});

// Keyboard support
window.addEventListener('keydown', (e)=>{
  const key = e.key;
  if ((key >= '0' && key <= '9') || key === '.') {
    appendValue(key);
    e.preventDefault();
    return;
  }
  if (key === 'Enter' || key === '=') { calculate(); e.preventDefault(); return; }
  if (key === 'Backspace') { backspace(); e.preventDefault(); return; }
  if (key === 'Escape') { clearAll(); e.preventDefault(); return; }
  if (key === '+' || key === '-' || key === '*' || key === '/') {
    appendValue(key);
    e.preventDefault();
    return;
  }
});

// initialize
clearAll();
