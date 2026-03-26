const screen = document.getElementById('screen');
let currentInput = '';
let isCalculated = false;

function getDisplayString(expr) {
    if (!expr) return '0';
    // Replace operators with prettier ones for display
    let displayStr = expr.replace(/\*/g, '×').replace(/\//g, '÷');
    return displayStr;
}

function updateScreen() {
    screen.value = getDisplayString(currentInput);
    
    // Auto-adjust font size based on length
    if (screen.value.length > 14) {
        screen.style.fontSize = '1.8rem';
    } else if (screen.value.length > 10) {
        screen.style.fontSize = '2.2rem';
    } else {
        screen.style.fontSize = '3rem';
    }
}

function appendNumber(number) {
    if (currentInput === 'Error') clearScreen();
    
    if (isCalculated) {
        currentInput = '';
        isCalculated = false;
    }
    
    // Prevent leading zero unless followed by dot
    if (number === '0' || number === '00') {
        const parts = currentInput.split(/[+\-*/%]/);
        const lastPart = parts[parts.length - 1];
        if (lastPart === '0') return; // already 0
    }
    
    currentInput += number;
    updateScreen();
}

function appendOperator(operator) {
    if (currentInput === 'Error') clearScreen();
    
    // Allow negative numbers at the start
    if (currentInput === '' && operator === '-') {
        currentInput = '-';
        updateScreen();
        return;
    } else if (currentInput === '' || currentInput === '-') {
        return;
    }
    
    isCalculated = false;
    
    const lastChar = currentInput.slice(-1);
    if (['+', '-', '*', '/', '%'].includes(lastChar)) {
        currentInput = currentInput.slice(0, -1) + operator;
    } else {
        currentInput += operator;
    }
    updateScreen();
}

function appendDot() {
    if (currentInput === 'Error') clearScreen();
    
    if (isCalculated) {
        currentInput = '0.';
        isCalculated = false;
        updateScreen();
        return;
    }
    
    const parts = currentInput.split(/[+\-*/%]/);
    const lastPart = parts[parts.length - 1];
    
    if (!lastPart.includes('.')) {
        if (lastPart === '') {
            currentInput += '0.';
        } else {
            currentInput += '.';
        }
    }
    updateScreen();
}

function clearScreen() {
    currentInput = '';
    isCalculated = false;
    updateScreen();
}

function deleteChar() {
    if (currentInput === 'Error') {
        clearScreen();
        return;
    }
    if (isCalculated) {
        clearScreen();
        return;
    }
    currentInput = currentInput.slice(0, -1);
    updateScreen();
}

function calculate() {
    if (currentInput === '' || currentInput === 'Error') return;
    
    try {
        // Prevent evaluation if ends with an operator
        const lastChar = currentInput.slice(-1);
        if (['+', '-', '*', '/', '%'].includes(lastChar)) {
            currentInput = currentInput.slice(0, -1);
        }
        
        let expression = currentInput;
        // Use Function instead of eval for evaluating mathematical expressions correctly
        let result = new Function('return (' + expression + ')')();
        
        if (!isFinite(result) || isNaN(result)) {
            currentInput = 'Error';
        } else {
            // Fix floating point issues
            result = Math.round(result * 10000000000) / 10000000000;
            currentInput = result.toString();
        }
        isCalculated = true;
        updateScreen();
    } catch (e) {
        currentInput = 'Error';
        isCalculated = true;
        updateScreen();
    }
}

// Keyboard support
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    if (/[0-9]/.test(key)) {
        appendNumber(key);
    } else if (['+', '-', '*', '/', '%'].includes(key)) {
        appendOperator(key);
    } else if (key === '.' || key === ',') {
        appendDot();
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault(); // Ngăn hành vi submit form nếu có
        calculate();
    } else if (key === 'Backspace') {
        deleteChar();
    } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        clearScreen();
    }
});

// Init screen
updateScreen();