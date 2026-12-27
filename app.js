let currentOperand = '0';
let expression = '';
let justEvaluated = false;
let history = [];
let lastWasOperator = false;

const currentTextElement = document.getElementById('current-operand');
const previousTextElement = document.getElementById('previous-operand');
const historyListElement = document.getElementById('history-list');
const historyPanelElement = document.getElementById('history-panel');
const copyFeedbackElement = document.getElementById('copy-feedback');

const MAX_HISTORY = 20;

function updateDisplay() {
    currentTextElement.innerText = currentOperand;
    previousTextElement.innerText = expression;
    currentTextElement.classList.toggle('error', currentOperand === 'Error');
}

function isError() {
    return currentOperand === 'Error';
}

function clearErrorIfNeeded() {
    if (isError()) {
        currentOperand = '0';
        expression = '';
        justEvaluated = false;
        lastWasOperator = false;
    }
}

function appendNumber(number) {
    clearErrorIfNeeded();

    if (justEvaluated) {
        // Si se acaba de evaluar y se escribe un número, empezar de nuevo
        expression = '';
        currentOperand = '0';
        justEvaluated = false;
        lastWasOperator = false;
    }

    if (number === '.') {
        const segment = currentOperand.match(/(\d*\.?\d*)$/);
        const currentSeg = segment ? segment[0] : currentOperand;
        if (currentSeg.includes('.')) return;
        if (currentOperand === '' || /[+\-*/^(]$/.test(currentOperand)) {
            currentOperand = currentOperand + '0.';
            updateDisplay();
            return;
        }
    }

    if ((currentOperand === '0' || currentOperand === '') && number !== '.') {
        currentOperand = number.toString();
        currentOperand = number.toString();
    } else {
        // Evitar múltiples ceros iniciales
        if (currentOperand === '0' && number === '0') {
            updateDisplay();
            return;
        }
        currentOperand = currentOperand.toString() + number.toString();
    }

    lastWasOperator = false;
    updateDisplay();
}

function appendOperator(op) {
    clearErrorIfNeeded();

    const normalized = op;

    if (justEvaluated) {
        // Continuar desde el resultado: 5 =, * -> "5*"
        expression = currentOperand + normalized;
        currentOperand = '';
        justEvaluated = false;
        lastWasOperator = true;
        updateDisplay();
        return;
    }

    // Permitir inicio negativo
    if ((currentOperand === '' || currentOperand === '0') && expression === '' && op === '-') {
        currentOperand = '-';
        updateDisplay();
        return;
    }

    // Permitir negativo unario después de '(' o después de otro operador (ej: 5*(-2), 2* -3)
    if ((currentOperand === '' || currentOperand === '0') && op === '-' && /[(*\/^]$/.test(expression)) {
        currentOperand = '-';
        updateDisplay();
        return;
    }

    // Si no hay operando actual pero sí expresión
    if (currentOperand === '' || currentOperand === '-') {
        if (expression === '') return;
        // Reemplazar operador final si existe (pero no romper "(-")
        if (/[+\-*/^]$/.test(expression)) {
            if (/\($/.test(expression) && normalized !== '-') return;
            expression = expression.slice(0, -1) + normalized;
            previousTextElement.innerText = expression;
            return;
        }
        // Si la expresión termina en ')' o en número/constante insertada, permitir operador
        if (/[)\d.]$/.test(expression)) {
            expression = expression + normalized;
            currentOperand = '';
            lastWasOperator = true;
            updateDisplay();
            return;
        }
        return;
    }

    // Mover operando actual a la expresión
    expression = expression + currentOperand + normalized;
    currentOperand = '';
    lastWasOperator = true;
    updateDisplay();
}

function appendFunction(funcName) {
    clearErrorIfNeeded();

    const fnMap = {
        'sin': 'sin(',
        'cos': 'cos(',
        'tan': 'tan(',
        'sqrt': 'sqrt(',
        'log': 'log(',
        'ln': 'ln('
    };
    const fnText = fnMap[funcName];
    if (!fnText) return;

    if (justEvaluated) {
        // Aplicar función sobre el resultado: sin(resultado)
        expression = fnText + currentOperand;
        currentOperand = '';
        justEvaluated = false;
        lastWasOperator = false;
        updateDisplay();
        return;
    }

    if (currentOperand === '0' && expression === '') {
        currentOperand = '';
    }

    // Si hay un número en currentOperand, multiplicación implícita: 2sin( -> 2*sin(
    if (currentOperand !== '' && /[\d)]$/.test(currentOperand)) {
        expression = expression + currentOperand + '*' + fnText;
        currentOperand = '';
    } else if (currentOperand === '-') {
        expression = expression + '(-' + fnText;
        currentOperand = '';
    } else {
        // Caso: después de operador o paréntesis abierto o inicio
        expression = expression + fnText;
        // currentOperand puede ser '' ya
        if (currentOperand === '') {
            // ok
        }
    }

    lastWasOperator = false;
    updateDisplay();
}

function appendConstant(name) {
    clearErrorIfNeeded();
    const value = name === 'pi' ? String(Math.PI) : String(Math.E);

    if (justEvaluated) {
        expression = '';
        currentOperand = value;
        justEvaluated = false;
        updateDisplay();
        return;
    }

    if (currentOperand === '0' || currentOperand === '') {
        // Si venimos de un número o ')', multiplicación implícita
        if (expression !== '' && /[\d).]$/.test(expression.slice(-1))) {
            expression = expression + '*' + value;
            currentOperand = '';
        } else {
            currentOperand = value;
        }
    } else if (/[\d.]$/.test(currentOperand)) {
        // 2π => 2*π
        expression = expression + currentOperand + '*' + value;
        currentOperand = '';
    } else {
        currentOperand = value;
    }

    lastWasOperator = false;
    updateDisplay();
}

function appendParenthesis(paren) {
    clearErrorIfNeeded();

    if (justEvaluated) {
        if (paren === '(') {
            expression = '';
            currentOperand = '';
            justEvaluated = false;
        } else {
            // cerrar sobre el resultado
            expression = currentOperand;
            currentOperand = '';
            justEvaluated = false;
        }
    }

    if (paren === '(') {
        if (currentOperand === '0' && expression === '') {
            currentOperand = '';
        }
        // Multiplicación implícita: 2( o )(
        if (currentOperand !== '' && /[\d).]$/.test(currentOperand)) {
            expression = expression + currentOperand + '*(';
            currentOperand = '';
        } else if (currentOperand === '-') {
            expression = expression + '(-';
            currentOperand = '';
        } else {
            expression = expression + currentOperand + '(';
            currentOperand = '';
        }
    } else {
        // ')'
        const full = expression + currentOperand;
        const open = (full.match(/\(/g) || []).length;
        const close = (full.match(/\)/g) || []).length;
        if (open <= close) return; // nada que cerrar
        if (currentOperand === '' && /[+\-*/^(]$/.test(expression)) return; // no cerrar tras operador
        expression = expression + currentOperand + ')';
        currentOperand = '';
    }

    lastWasOperator = false;
    updateDisplay();
}

function clearDisplay() {
    currentOperand = '0';
    expression = '';
    justEvaluated = false;
    lastWasOperator = false;
    updateDisplay();
}

function deleteNumber() {
    clearErrorIfNeeded();

    if (justEvaluated) {
        // Borrar resultado completo
        clearDisplay();
        return;
    }

    if (currentOperand !== '') {
        currentOperand = currentOperand.toString().slice(0, -1);
        if (currentOperand === '' || currentOperand === '-') {
            currentOperand = '';
        }
        if (currentOperand === '' && expression === '') currentOperand = '0';
        updateDisplay();
        return;
    }

    // Si no hay currentOperand, borrar de la expresión
    if (expression !== '') {
        // Borrar funciones completas como "sin(" o "sqrt("
        const fnMatch = expression.match(/(sin\(|cos\(|tan\(|sqrt\(|log\(|ln\()$/);
        if (fnMatch) {
            expression = expression.slice(0, -fnMatch[0].length);
        } else {
            expression = expression.slice(0, -1);
        }
        if (expression === '' && currentOperand === '') currentOperand = '0';
        updateDisplay();
    }
}

function toggleSign() {
    clearErrorIfNeeded();
    if (currentOperand === '' || currentOperand === '0') return;

    if (justEvaluated) {
        expression = '';
        justEvaluated = false;
    }

    // Si es un número simple (posible negativo)
    if (/^-?\d+(\.\d+)?$/.test(currentOperand)) {
        if (currentOperand.startsWith('-')) {
            currentOperand = currentOperand.slice(1);
        } else {
            currentOperand = '-' + currentOperand;
        }
        updateDisplay();
        return;
    }

    // Si empieza con "-", quitarlo; si no, prefijarlo
    if (currentOperand.startsWith('-')) {
        currentOperand = currentOperand.slice(1);
    } else {
        currentOperand = '-' + currentOperand;
    }
    updateDisplay();
}

function applyPercent() {
    clearErrorIfNeeded();
    if (currentOperand === '' || isError()) return;
    const value = parseFloat(currentOperand);
    if (isNaN(value)) {
        // intentar evaluar lo que haya
        const evaluated = safeEvaluate(expression + currentOperand);
        if (evaluated === null) { showError(); return; }
        currentOperand = formatResult(evaluated / 100);
        expression = '';
        justEvaluated = true;
        updateDisplay();
        return;
    }
    currentOperand = formatResult(value / 100);
    justEvaluated = true;
    expression = '';
    updateDisplay();
}

function applySquare() {
    clearErrorIfNeeded();
    if (currentOperand === '' && expression === '') return;
    if (currentOperand === '') {
        // aplicar al cierre de expresión si termina en ')'
        if (expression.endsWith(')')) {
            expression = '(' + expression + ')^2';
            const res = safeEvaluate(expression);
            if (res === null) { showError(); return; }
            addToHistory(expression, formatResult(res));
            currentOperand = formatResult(res);
            expression = '';
            justEvaluated = true;
            updateDisplay();
        }
        return;
    }
    const base = expression + currentOperand;
    const expr = '(' + base + ')^2';
    const res = safeEvaluate(expr);
    if (res === null) { showError(); return; }
    addToHistory(expr, formatResult(res));
    currentOperand = formatResult(res);
    expression = '';
    justEvaluated = true;
    lastWasOperator = false;
    updateDisplay();
}

function applyInverse() {
    clearErrorIfNeeded();
    if (currentOperand === '' && expression === '') return;
    const base = (expression + currentOperand) || currentOperand;
    if (base === '') return;
    const expr = '1/(' + base + ')';
    const res = safeEvaluate(expr);
    if (res === null) { showError(); return; }
    addToHistory(expr, formatResult(res));
    currentOperand = formatResult(res);
    expression = '';
    justEvaluated = true;
    lastWasOperator = false;
    updateDisplay();
}

function showError() {
    currentOperand = 'Error';
    // mantener expression como contexto si se quiere; aquí la limpiamos para facilitar recuperación
    expression = '';
    justEvaluated = true;
    lastWasOperator = false;
    updateDisplay();
}

function formatResult(num) {
    if (typeof num !== 'number' || !isFinite(num) || isNaN(num)) return 'Error';
    // Evitar -0
    if (Object.is(num, -0)) num = 0;
    // Redondear errores de flotante
    const rounded = Math.round(num * 1e12) / 1e12;
    // Usar notación compacta si es muy largo
    let str = String(rounded);
    if (str.length > 14) {
        // intentar notación precisa
        const fixed = rounded.toPrecision(12);
        str = parseFloat(fixed).toString();
    }
    return str;
}

function safeEvaluate(rawExpr) {
    if (!rawExpr || rawExpr.trim() === '') return null;

    let expr = rawExpr.trim();

    // Reemplazar símbolos visuales
    expr = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

    // Si termina en operador, quitarlo
    while (/[+\-*/^.(]$/.test(expr)) {
        // pero no quitar '-' si es inicio o "(-"
        if (expr === '-' || /\(-$/.test(expr)) break;
        expr = expr.slice(0, -1);
    }
    if (expr === '' || expr === '-') return null;

    // Balancear paréntesis faltantes
    const open = (expr.match(/\(/g) || []).length;
    const close = (expr.match(/\)/g) || []).length;
    if (close > open) return null;
    if (open > close) {
        expr = expr + ')'.repeat(open - close);
    }

    // Validar caracteres permitidos (después de insertar funciones)
    // Permitimos dígitos, operadores, punto, paréntesis, espacios y letras para nombres de función
    if (!/^[0-9+\-*/^().\s a-zA-Z]+$/.test(expr)) return null;

    let jsExpr = expr;

    // Potencia: ^ -> **
    jsExpr = jsExpr.replace(/\^/g, '**');

    // Constantes (tokens independientes)
    jsExpr = jsExpr.replace(/\bpi\b/gi, 'PI_CONST');
    jsExpr = jsExpr.replace(/\be\b/g, 'E_CONST');

    // Funciones: mapear a wrappers seguros
    jsExpr = jsExpr.replace(/\bsin\(/g, '__sin(');
    jsExpr = jsExpr.replace(/\bcos\(/g, '__cos(');
    jsExpr = jsExpr.replace(/\btan\(/g, '__tan(');
    jsExpr = jsExpr.replace(/\bsqrt\(/g, '__sqrt(');
    jsExpr = jsExpr.replace(/\blog\(/g, '__log(');
    jsExpr = jsExpr.replace(/\bln\(/g, '__ln(');

    // Validación final: solo tokens esperados
    const stripped = jsExpr
        .replace(/__(sin|cos|tan|sqrt|log|ln)/g, '')
        .replace(/PI_CONST/g, '')
        .replace(/E_CONST/g, '')
        .replace(/[0-9+\-*/().\s]/g, '');
    if (stripped.length !== 0) return null;

    // Evitar operadores peligrosos/secuencias raras
    if (/\*\*\*+/.test(jsExpr)) return null;

    try {
        const fn = new Function(
            'PI_CONST', 'E_CONST',
            '__sin', '__cos', '__tan', '__sqrt', '__log', '__ln',
            '"use strict"; return (' + jsExpr + ');'
        );
        const toRad = (deg) => deg * Math.PI / 180;
        const result = fn(
            Math.PI,
            Math.E,
            (d) => Math.sin(toRad(d)),
            (d) => Math.cos(toRad(d)),
            (d) => {
                const r = Math.cos(toRad(d));
                // Evitar el caso de tan(90°) por error de flotante
                if (Math.abs(r) < 1e-12) return NaN;
                return Math.tan(toRad(d));
            },
            (x) => Math.sqrt(x),
            (x) => Math.log10(x),
            (x) => Math.log(x)
        );
        if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) return null;
        return result;
    } catch (e) {
        return null;
    }
}

function compute() {
    clearErrorIfNeeded();

    let fullExpression = expression + currentOperand;
    if (!fullExpression || fullExpression.trim() === '') return;

    // Si no hay operadores/funciones y es solo un número, no hacer nada especial
    if (/^-?\d+(\.\d+)?$/.test(fullExpression.trim())) {
        currentOperand = formatResult(parseFloat(fullExpression));
        expression = '';
        justEvaluated = true;
        updateDisplay();
        return;
    }

    const result = safeEvaluate(fullExpression);
    if (result === null) {
        showError();
        return;
    }

    // Guardar en historial con la expresión "bonita"
    const prettyExpr = prettifyExpression(fullExpression);
    const formatted = formatResult(result);
    addToHistory(prettyExpr, formatted);

    currentOperand = formatted;
    expression = '';
    justEvaluated = true;
    lastWasOperator = false;
    updateDisplay();
}

function prettifyExpression(expr) {
    return expr
        .replace(/\*/g, '×')
        .replace(/\//g, '÷')
        .replace(/\bpi\b/gi, 'π')
        .replace(/\be\b/g, 'e');
}

function addToHistory(expr, result) {
    if (result === 'Error') return;
    history.unshift({ expr, result });
    if (history.length > MAX_HISTORY) history.pop();
    renderHistory();
}

function renderHistory() {
    if (!historyListElement) return;
    historyListElement.innerHTML = '';

    if (history.length === 0) {
        const li = document.createElement('li');
        li.className = 'history-empty';
        li.textContent = 'Sin cálculos aún';
        historyListElement.appendChild(li);
        return;
    }

    history.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.title = 'Clic para usar este resultado';
        li.innerHTML = `<span class="expr">${escapeHtml(item.expr)} =</span><span class="res">${escapeHtml(item.result)}</span>`;
        li.addEventListener('click', () => useHistoryResult(index));
        historyListElement.appendChild(li);
    });
}

function useHistoryResult(index) {
    const item = history[index];
    if (!item) return;
    clearErrorIfNeeded();
    if (justEvaluated || currentOperand === '0' || currentOperand === '') {
        currentOperand = item.result;
        expression = '';
        justEvaluated = false;
    } else {
        // Insertar resultado en la posición actual
        currentOperand = currentOperand + item.result;
    }
    lastWasOperator = false;
    updateDisplay();
}

function clearHistory() {
    history = [];
    renderHistory();
}

function toggleHistory() {
    historyPanelElement.classList.toggle('hidden');
}

async function copyResult() {
    const text = currentOperand;
    if (!text || text === 'Error') {
        showCopyFeedback('Nada que copiar');
        return;
    }
    try {
        await navigator.clipboard.writeText(text);
        showCopyFeedback('Copiado');
    } catch (e) {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showCopyFeedback('Copiado');
        } catch (err) {
            showCopyFeedback('No se pudo copiar');
        }
        document.body.removeChild(ta);
    }
}

function showCopyFeedback(msg) {
    copyFeedbackElement.textContent = msg;
    setTimeout(() => {
        if (copyFeedbackElement.textContent === msg) copyFeedbackElement.textContent = '';
    }, 1500);
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Soporte de teclado
document.addEventListener('keydown', (event) => {
    const key = event.key;

    // Evitar que el navegador haga scroll/busquedas con algunas teclas
    if (key === '/' || key === 'Enter') {
        event.preventDefault();
    }

    if (/^[0-9]$/.test(key)) {
        appendNumber(key);
        flashButtonByValue(key);
        return;
    }

    if (key === '.' || key === ',') {
        appendNumber('.');
        flashButtonByValue('.');
        return;
    }

    if (key === '+' || key === '-' || key === '*' || key === '/') {
        appendOperator(key);
        flashButtonByValue(key);
        return;
    }

    if (key === '^') {
        appendOperator('^');
        flashButtonByAction('pow');
        return;
    }

    if (key === 'Enter' || key === '=') {
        event.preventDefault();
        compute();
        flashButtonByAction('equals');
        return;
    }

    if (key === 'Backspace') {
        deleteNumber();
        flashButtonByAction('del');
        return;
    }

    if (key === 'Escape' || key.toLowerCase() === 'c') {
        // 'c' como atajo rápido de limpiar (común en calculadoras)
        if (key === 'Escape' || (key.toLowerCase() === 'c' && !event.ctrlKey && !event.metaKey)) {
            clearDisplay();
            flashButtonByAction('clear');
        }
        return;
    }

    if (key === '(' || key === ')') {
        appendParenthesis(key);
        flashButtonByAction(key);
        return;
    }

    if (key === '%') {
        applyPercent();
        flashButtonByAction('percent');
        return;
    }
});

function flashButtonByValue(value) {
    const btn = document.querySelector(`.btn[data-value="${CSS.escape(value)}"]`);
    if (btn) flashButton(btn);
}

function flashButtonByAction(action) {
    const btn = document.querySelector(`.btn[data-action="${CSS.escape(action)}"]`);
    if (btn) flashButton(btn);
}

function flashButton(btn) {
    btn.classList.add('key-active');
    setTimeout(() => btn.classList.remove('key-active'), 100);
}

// Reloj digital (hora local del navegador)
const clockTimeElement = document.getElementById('clock-time');
const clockDateElement = document.getElementById('clock-date');

function actualizarReloj() {
    if (!clockTimeElement || !clockDateElement) return;
    const ahora = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const hora = `${pad(ahora.getHours())}:${pad(ahora.getMinutes())}:${pad(ahora.getSeconds())}`;
    const fecha = ahora.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

    clockTimeElement.textContent = hora;
    clockTimeElement.setAttribute('datetime', ahora.toISOString());
    clockDateElement.textContent = fecha.charAt(0).toUpperCase() + fecha.slice(1);
}

function iniciarReloj() {
    actualizarReloj();
    // Alinear el primer intervalo al cambio de segundo
    const msAlSiguienteSegundo = 1000 - new Date().getMilliseconds();
    setTimeout(() => {
        actualizarReloj();
        setInterval(actualizarReloj, 1000);
    }, msAlSiguienteSegundo);

    // Corregir desfase si la pestaña estuvo suspendida
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) actualizarReloj();
    });
    window.addEventListener('focus', actualizarReloj);
}

// Inicializar pantalla, historial y reloj
updateDisplay();
renderHistory();
iniciarReloj();
