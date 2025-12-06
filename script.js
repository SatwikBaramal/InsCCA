/**
 * SatwikVault - Text Encryption Tool
 * Implements classic ciphers and modern encoding methods
 */

// ============================================
// Algorithm Descriptions
// ============================================
const algorithmDescriptions = {
    caesar: "Shifts each letter by 3 positions in the alphabet (Julius Caesar's cipher)",
    rot13: "Rotates letters by 13 positions — encrypting twice returns the original",
    vigenere: "Polyalphabetic cipher using the keyword 'SECRET' for shifting",
    atbash: "Reverses the alphabet: A↔Z, B↔Y, C↔X, and so on",
    base64: "Standard binary-to-text encoding used in web & email systems",
    hex: "Converts each character to its hexadecimal (base 16) value"
};

// ============================================
// Cipher Implementations
// ============================================

/**
 * Caesar Cipher
 * Shifts each letter by a fixed number of positions
 */
const caesarCipher = {
    encrypt: (text, shift = 3) => {
        return text.split('').map(char => {
            if (char.match(/[a-z]/i)) {
                const code = char.charCodeAt(0);
                const isUpperCase = code >= 65 && code <= 90;
                const base = isUpperCase ? 65 : 97;
                return String.fromCharCode(((code - base + shift) % 26 + 26) % 26 + base);
            }
            return char;
        }).join('');
    },
    
    decrypt: (text, shift = 3) => {
        return caesarCipher.encrypt(text, -shift);
    }
};

/**
 * ROT13 Cipher
 * Special case of Caesar cipher with shift of 13
 * Self-reversing: encrypt and decrypt are the same operation
 */
const rot13Cipher = {
    encrypt: (text) => {
        return caesarCipher.encrypt(text, 13);
    },
    
    decrypt: (text) => {
        return caesarCipher.encrypt(text, 13); // ROT13 is self-reversing
    }
};

/**
 * Vigenère Cipher
 * Polyalphabetic substitution using a keyword
 */
const vigenereCipher = {
    keyword: 'SECRET',
    
    encrypt: (text) => {
        const keyword = vigenereCipher.keyword.toUpperCase();
        let keyIndex = 0;
        
        return text.split('').map(char => {
            if (char.match(/[a-z]/i)) {
                const code = char.charCodeAt(0);
                const isUpperCase = code >= 65 && code <= 90;
                const base = isUpperCase ? 65 : 97;
                const shift = keyword.charCodeAt(keyIndex % keyword.length) - 65;
                keyIndex++;
                return String.fromCharCode(((code - base + shift) % 26) + base);
            }
            return char;
        }).join('');
    },
    
    decrypt: (text) => {
        const keyword = vigenereCipher.keyword.toUpperCase();
        let keyIndex = 0;
        
        return text.split('').map(char => {
            if (char.match(/[a-z]/i)) {
                const code = char.charCodeAt(0);
                const isUpperCase = code >= 65 && code <= 90;
                const base = isUpperCase ? 65 : 97;
                const shift = keyword.charCodeAt(keyIndex % keyword.length) - 65;
                keyIndex++;
                return String.fromCharCode(((code - base - shift + 26) % 26) + base);
            }
            return char;
        }).join('');
    }
};

/**
 * Atbash Cipher
 * Reverses the alphabet (A↔Z, B↔Y, etc.)
 * Self-reversing cipher
 */
const atbashCipher = {
    encrypt: (text) => {
        return text.split('').map(char => {
            if (char.match(/[a-z]/i)) {
                const code = char.charCodeAt(0);
                const isUpperCase = code >= 65 && code <= 90;
                const base = isUpperCase ? 65 : 97;
                const position = code - base;
                const newPosition = 25 - position;
                return String.fromCharCode(newPosition + base);
            }
            return char;
        }).join('');
    },
    
    decrypt: (text) => {
        return atbashCipher.encrypt(text); // Atbash is self-reversing
    }
};

/**
 * Base64 Encoding
 * Standard binary-to-text encoding
 */
const base64Cipher = {
    encrypt: (text) => {
        try {
            // Handle Unicode characters properly
            return btoa(unescape(encodeURIComponent(text)));
        } catch (e) {
            throw new Error('Invalid input for Base64 encoding');
        }
    },
    
    decrypt: (text) => {
        try {
            return decodeURIComponent(escape(atob(text)));
        } catch (e) {
            throw new Error('Invalid Base64 string');
        }
    }
};

/**
 * Hexadecimal Encoding
 * Converts text to hexadecimal representation
 */
const hexCipher = {
    encrypt: (text) => {
        return Array.from(text)
            .map(char => char.charCodeAt(0).toString(16).padStart(2, '0'))
            .join(' ');
    },
    
    decrypt: (text) => {
        try {
            // Remove spaces and handle both spaced and non-spaced hex
            const cleanHex = text.replace(/\s+/g, '');
            if (!/^[0-9a-fA-F]*$/.test(cleanHex)) {
                throw new Error('Invalid hexadecimal string');
            }
            if (cleanHex.length % 2 !== 0) {
                throw new Error('Hex string must have even length');
            }
            
            let result = '';
            for (let i = 0; i < cleanHex.length; i += 2) {
                result += String.fromCharCode(parseInt(cleanHex.substr(i, 2), 16));
            }
            return result;
        } catch (e) {
            throw new Error('Invalid hexadecimal string');
        }
    }
};

// ============================================
// Cipher Registry
// ============================================
const ciphers = {
    caesar: caesarCipher,
    rot13: rot13Cipher,
    vigenere: vigenereCipher,
    atbash: atbashCipher,
    base64: base64Cipher,
    hex: hexCipher
};

// ============================================
// DOM Elements
// ============================================
const elements = {
    algorithm: document.getElementById('algorithm'),
    algorithmInfo: document.getElementById('algorithmInfo'),
    inputText: document.getElementById('inputText'),
    outputText: document.getElementById('outputText'),
    encryptBtn: document.getElementById('encryptBtn'),
    decryptBtn: document.getElementById('decryptBtn'),
    swapBtn: document.getElementById('swapBtn'),
    clearInput: document.getElementById('clearInput'),
    copyOutput: document.getElementById('copyOutput'),
    toast: document.getElementById('toast'),
    // Visualization elements
    showSteps: document.getElementById('showSteps'),
    visualizationPanel: document.getElementById('visualizationPanel'),
    originalChars: document.getElementById('originalChars'),
    resultChars: document.getElementById('resultChars'),
    vizTableBody: document.getElementById('vizTableBody'),
    vizEmpty: document.getElementById('vizEmpty'),
    replayAnimation: document.getElementById('replayAnimation')
};

// ============================================
// Visualization State
// ============================================
let currentSteps = [];
let currentAnimation = null;
let lastEncryptionData = null;

// ============================================
// UI Functions
// ============================================

/**
 * Show toast notification
 */
function showToast(message, isError = false) {
    elements.toast.textContent = message;
    elements.toast.classList.toggle('error', isError);
    elements.toast.classList.add('show');
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 2500);
}

/**
 * Update algorithm description
 */
function updateAlgorithmInfo() {
    const algorithm = elements.algorithm.value;
    const infoText = elements.algorithmInfo.querySelector('.info-text');
    infoText.textContent = algorithmDescriptions[algorithm] || '';
}

// ============================================
// Step Generation Functions
// ============================================

/**
 * Generate steps for Caesar cipher
 */
function generateCaesarSteps(text, shift = 3, isDecrypt = false) {
    const actualShift = isDecrypt ? -shift : shift;
    const steps = [];
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char.match(/[a-z]/i)) {
            const code = char.charCodeAt(0);
            const isUpperCase = code >= 65 && code <= 90;
            const base = isUpperCase ? 65 : 97;
            const position = code - base;
            const newPosition = ((position + actualShift) % 26 + 26) % 26;
            const resultChar = String.fromCharCode(newPosition + base);
            
            steps.push({
                original: char,
                position: position,
                calculation: `(${position} ${actualShift >= 0 ? '+' : ''}${actualShift}) mod 26 = ${newPosition}`,
                result: resultChar,
                isLetter: true
            });
        } else {
            steps.push({
                original: char,
                position: '-',
                calculation: 'Not a letter (unchanged)',
                result: char,
                isLetter: false
            });
        }
    }
    return steps;
}

/**
 * Generate steps for ROT13 cipher
 */
function generateRot13Steps(text) {
    return generateCaesarSteps(text, 13, false);
}

/**
 * Generate steps for Vigenère cipher
 */
function generateVigenereSteps(text, isDecrypt = false) {
    const keyword = 'SECRET';
    const steps = [];
    let keyIndex = 0;
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char.match(/[a-z]/i)) {
            const code = char.charCodeAt(0);
            const isUpperCase = code >= 65 && code <= 90;
            const base = isUpperCase ? 65 : 97;
            const position = code - base;
            const keyChar = keyword[keyIndex % keyword.length];
            const keyShift = keyChar.charCodeAt(0) - 65;
            
            let newPosition;
            let calculation;
            if (isDecrypt) {
                newPosition = ((position - keyShift + 26) % 26);
                calculation = `(${position} - ${keyShift}[${keyChar}]) mod 26 = ${newPosition}`;
            } else {
                newPosition = ((position + keyShift) % 26);
                calculation = `(${position} + ${keyShift}[${keyChar}]) mod 26 = ${newPosition}`;
            }
            
            const resultChar = String.fromCharCode(newPosition + base);
            keyIndex++;
            
            steps.push({
                original: char,
                position: position,
                keyChar: keyChar,
                keyShift: keyShift,
                calculation: calculation,
                result: resultChar,
                isLetter: true
            });
        } else {
            steps.push({
                original: char,
                position: '-',
                calculation: 'Not a letter (unchanged)',
                result: char,
                isLetter: false
            });
        }
    }
    return steps;
}

/**
 * Generate steps for Atbash cipher
 */
function generateAtbashSteps(text) {
    const steps = [];
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char.match(/[a-z]/i)) {
            const code = char.charCodeAt(0);
            const isUpperCase = code >= 65 && code <= 90;
            const base = isUpperCase ? 65 : 97;
            const position = code - base;
            const newPosition = 25 - position;
            const resultChar = String.fromCharCode(newPosition + base);
            
            steps.push({
                original: char,
                position: position,
                calculation: `25 - ${position} = ${newPosition}`,
                result: resultChar,
                isLetter: true
            });
        } else {
            steps.push({
                original: char,
                position: '-',
                calculation: 'Not a letter (unchanged)',
                result: char,
                isLetter: false
            });
        }
    }
    return steps;
}

/**
 * Generate steps for Base64 encoding
 */
function generateBase64Steps(text, isDecrypt = false) {
    const steps = [];
    
    if (isDecrypt) {
        // For Base64 decoding, show character groups
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            steps.push({
                original: char,
                position: i,
                calculation: 'Base64 decode',
                result: '•',
                isLetter: true
            });
        }
    } else {
        // For Base64 encoding
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const charCode = char.charCodeAt(0);
            steps.push({
                original: char,
                position: charCode,
                calculation: `ASCII ${charCode} → Base64`,
                result: '•',
                isLetter: true
            });
        }
    }
    return steps;
}

/**
 * Generate steps for Hex encoding
 */
function generateHexSteps(text, isDecrypt = false) {
    const steps = [];
    
    if (isDecrypt) {
        const cleanHex = text.replace(/\s+/g, '');
        for (let i = 0; i < cleanHex.length; i += 2) {
            const hexPair = cleanHex.substr(i, 2);
            const charCode = parseInt(hexPair, 16);
            const resultChar = String.fromCharCode(charCode);
            steps.push({
                original: hexPair,
                position: `0x${hexPair}`,
                calculation: `hex(${hexPair}) = ${charCode}`,
                result: resultChar,
                isLetter: true
            });
        }
    } else {
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const charCode = char.charCodeAt(0);
            const hexValue = charCode.toString(16).padStart(2, '0');
            steps.push({
                original: char,
                position: charCode,
                calculation: `ASCII ${charCode} → hex`,
                result: hexValue,
                isLetter: true
            });
        }
    }
    return steps;
}

/**
 * Get step generator for algorithm
 */
function getStepGenerator(algorithm, isDecrypt) {
    const generators = {
        caesar: (text) => generateCaesarSteps(text, 3, isDecrypt),
        rot13: generateRot13Steps,
        vigenere: (text) => generateVigenereSteps(text, isDecrypt),
        atbash: generateAtbashSteps,
        base64: (text) => generateBase64Steps(text, isDecrypt),
        hex: (text) => generateHexSteps(text, isDecrypt)
    };
    return generators[algorithm];
}

// ============================================
// Visualization Functions
// ============================================

/**
 * Clear visualization
 */
function clearVisualization() {
    if (currentAnimation) {
        clearTimeout(currentAnimation);
        currentAnimation = null;
    }
    elements.originalChars.innerHTML = '';
    elements.resultChars.innerHTML = '';
    elements.vizTableBody.innerHTML = '';
    elements.visualizationPanel.classList.remove('has-content');
}

/**
 * Create character box element
 */
function createCharBox(char, isSpace = false) {
    const box = document.createElement('div');
    box.className = 'char-box' + (isSpace ? ' space' : '');
    if (!isSpace) {
        box.textContent = char;
    }
    return box;
}

/**
 * Create table row for step
 */
function createStepRow(step) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td class="char-original">${step.original === ' ' ? '␣' : step.original}</td>
        <td>${step.position}</td>
        <td class="calculation">${step.calculation}</td>
        <td class="char-result">${step.result === ' ' ? '␣' : step.result}</td>
    `;
    return row;
}

/**
 * Animate visualization step by step
 */
function animateVisualization(steps, resultText) {
    clearVisualization();
    
    if (steps.length === 0) return;
    
    elements.visualizationPanel.classList.add('has-content');
    
    // Create all character boxes (hidden initially)
    const originalBoxes = [];
    const resultBoxes = [];
    const tableRows = [];
    
    steps.forEach((step, index) => {
        const isSpace = step.original === ' ';
        
        // Original character box
        const origBox = createCharBox(step.original, isSpace);
        elements.originalChars.appendChild(origBox);
        originalBoxes.push(origBox);
        
        // Result character box
        const resBox = createCharBox(step.result, step.result === ' ');
        elements.resultChars.appendChild(resBox);
        resultBoxes.push(resBox);
        
        // Table row
        const row = createStepRow(step);
        elements.vizTableBody.appendChild(row);
        tableRows.push(row);
    });
    
    // Animate character by character
    let currentIndex = 0;
    const delay = 150; // ms per character
    
    function animateNext() {
        if (currentIndex >= steps.length) {
            // Animation complete - remove active states
            tableRows.forEach(row => row.classList.remove('active'));
            return;
        }
        
        // Remove active state from previous
        if (currentIndex > 0) {
            originalBoxes[currentIndex - 1].classList.remove('active');
            resultBoxes[currentIndex - 1].classList.remove('active');
            tableRows[currentIndex - 1].classList.remove('active');
        }
        
        // Show and activate current
        originalBoxes[currentIndex].classList.add('visible', 'active');
        resultBoxes[currentIndex].classList.add('visible', 'active');
        tableRows[currentIndex].classList.add('visible', 'active');
        
        currentIndex++;
        currentAnimation = setTimeout(animateNext, delay);
    }
    
    // Start animation after a brief pause
    currentAnimation = setTimeout(animateNext, 300);
}

/**
 * Replay the last animation
 */
function replayVisualization() {
    if (lastEncryptionData) {
        const { steps, result } = lastEncryptionData;
        animateVisualization(steps, result);
    }
}

/**
 * Toggle visualization panel visibility
 */
function toggleVisualizationPanel() {
    const isVisible = elements.showSteps.checked;
    if (isVisible) {
        elements.visualizationPanel.classList.add('active');
    } else {
        elements.visualizationPanel.classList.remove('active');
        clearVisualization();
    }
}

/**
 * Process text (encrypt or decrypt)
 */
function processText(mode) {
    const algorithm = elements.algorithm.value;
    const inputText = elements.inputText.value;
    
    if (!inputText.trim()) {
        showToast('Please enter some text first', true);
        return;
    }
    
    const cipher = ciphers[algorithm];
    if (!cipher) {
        showToast('Unknown algorithm selected', true);
        return;
    }
    
    try {
        const result = mode === 'encrypt' 
            ? cipher.encrypt(inputText)
            : cipher.decrypt(inputText);
        
        elements.outputText.value = result;
        
        // Visual feedback
        elements.outputText.parentElement.style.borderColor = 'var(--accent-primary)';
        setTimeout(() => {
            elements.outputText.parentElement.style.borderColor = '';
        }, 500);
        
        // Generate and show visualization if enabled
        if (elements.showSteps.checked) {
            const isDecrypt = mode === 'decrypt';
            const stepGenerator = getStepGenerator(algorithm, isDecrypt);
            if (stepGenerator) {
                const steps = stepGenerator(inputText);
                lastEncryptionData = { steps, result };
                animateVisualization(steps, result);
            }
        }
        
    } catch (error) {
        showToast(error.message || 'An error occurred', true);
        elements.outputText.value = '';
        clearVisualization();
    }
}

/**
 * Swap input and output
 */
function swapTexts() {
    const temp = elements.inputText.value;
    elements.inputText.value = elements.outputText.value;
    elements.outputText.value = temp;
}

/**
 * Clear input field
 */
function clearInput() {
    elements.inputText.value = '';
    elements.inputText.focus();
}

/**
 * Copy output to clipboard
 */
async function copyOutput() {
    const outputText = elements.outputText.value;
    
    if (!outputText) {
        showToast('Nothing to copy', true);
        return;
    }
    
    try {
        await navigator.clipboard.writeText(outputText);
        showToast('Copied to clipboard!');
    } catch (err) {
        // Fallback for older browsers
        elements.outputText.select();
        document.execCommand('copy');
        showToast('Copied to clipboard!');
    }
}

// ============================================
// Event Listeners
// ============================================
function initializeEventListeners() {
    // Algorithm change
    elements.algorithm.addEventListener('change', updateAlgorithmInfo);
    
    // Action buttons
    elements.encryptBtn.addEventListener('click', () => processText('encrypt'));
    elements.decryptBtn.addEventListener('click', () => processText('decrypt'));
    elements.swapBtn.addEventListener('click', swapTexts);
    elements.clearInput.addEventListener('click', clearInput);
    elements.copyOutput.addEventListener('click', copyOutput);
    
    // Visualization controls
    elements.showSteps.addEventListener('change', toggleVisualizationPanel);
    elements.replayAnimation.addEventListener('click', replayVisualization);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter to encrypt
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            processText('encrypt');
        }
        
        // Ctrl/Cmd + Shift + Enter to decrypt
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Enter') {
            e.preventDefault();
            processText('decrypt');
        }
    });
}

// ============================================
// Initialize
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    updateAlgorithmInfo();
    // Initialize visualization panel state (enabled by default)
    toggleVisualizationPanel();
});

