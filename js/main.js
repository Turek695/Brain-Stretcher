if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('./sw.js')
            .then(function(registration) {
                console.log('Service Worker registered successfully:', registration.scope);
                
                registration.addEventListener('updatefound', function() {
                    const newWorker = registration.installing;
                    console.log('New Service Worker available');
                    
                    newWorker.addEventListener('statechange', function() {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            console.log('New app version available - please refresh');
                            // Can add user notification here
                        }
                    });
                });
            })
            .catch(function(error) {
                console.log('Service Worker registration failed:', error);
            });
    });
}

const equationDisplay = document.querySelector(".display__equation");
const input = document.querySelector("#answer-input"); // Updated selector
const numButtons = document.querySelectorAll(".num-button");
const delButton = document.querySelector("#del");
const signButton = document.querySelector("#sign");
const comaButton = document.querySelector("#decimal");
const enterButton = document.querySelector("#enter");
const easyButton = document.querySelector("#lv1");
const mediumButton = document.querySelector("#lv2");
const hardButton = document.querySelector("#lv3");
const message = document.querySelector(".display__message");
const sumButton = document.querySelector("#sum");
const multButton = document.querySelector("#mult");
const subButton = document.querySelector("#sub");
const divButton = document.querySelector("#div");
const settingsButton = document.querySelector("#settings-btn");
const settingsModal = document.querySelector("#settings-modal");
const modalOkBtn = document.querySelector("#modal-ok-btn");
const maxRangeInput = document.querySelector("#max-range-input");
const difficultyRadios = document.querySelectorAll('input[name="difficulty"]');
const hintContainer = document.querySelector("#hint-container");
const hintText = document.querySelector("#hint-text");
const hintToggle = document.querySelector("#hint-toggle");

function announceMessage(text) {
    message.textContent = text;
    // Trigger screen reader announcement
    message.setAttribute('aria-live', 'polite');
    message.style.visibility = 'hidden';
    setTimeout(() => {
        message.style.visibility = 'visible';
    }, 50);
}

// start
let maxRange = 20;
let difficultyLevel = "easy";
let equationType = "sum";
let equation = equationGen(maxRange, difficultyLevel, equationType);
let wrongAttempts = 0;
equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
announceMessage("Witaj! Wybierz poziom trudności i działanie.");

function updateActiveButtons() {
    document.querySelectorAll('.button-level').forEach(btn => btn.classList.remove('active'));
    
    if (maxRange === 20 && difficultyLevel === 'easy') {
        easyButton.classList.add('active');
    } else if (maxRange === 50 && difficultyLevel === 'easy') {
        mediumButton.classList.add('active');
    } else if (maxRange === 100 && difficultyLevel === 'easy') {
        hardButton.classList.add('active');
    }
    
    document.querySelectorAll('.button-level__operator').forEach(btn => btn.classList.remove('active'));
    const activeOp = { 'sum': sumButton, 'sub': subButton, 'mult': multButton, 'div': divButton }[equationType];
    if (activeOp) activeOp.classList.add('active');
}

updateActiveButtons();

// screen buttons
easyButton.addEventListener("click", () => {
    maxRange = 20;
    difficultyLevel = "easy";
    maxRangeInput.value = 20;
    document.querySelector('input[name="difficulty"][value="easy"]').checked = true;
    updateActiveButtons();
    lvChange(20);
});
mediumButton.addEventListener("click", () => {
    maxRange = 50;
    difficultyLevel = "easy";
    maxRangeInput.value = 50;
    document.querySelector('input[name="difficulty"][value="easy"]').checked = true;
    updateActiveButtons();
    lvChange(50);
});
hardButton.addEventListener("click", () => {
    maxRange = 100;
    difficultyLevel = "easy";
    maxRangeInput.value = 100;
    document.querySelector('input[name="difficulty"][value="easy"]').checked = true;
    updateActiveButtons();
    lvChange(100);
});
sumButton.addEventListener("click", () => {
    if (equationType !== "sum") {
        typeChange("sum");
        updateActiveButtons();
    }
});
subButton.addEventListener("click", () => {
    if (equationType !== "sub") {
        typeChange("sub");
        updateActiveButtons();
    }
});
multButton.addEventListener("click", () => {
    if (equationType !== "mult") {
        typeChange("mult");
        updateActiveButtons();
    }
});
divButton.addEventListener("click", () => {
    if (equationType !== "div") {
        typeChange("div");
        updateActiveButtons();
    }
});

// Add keyboard support for number buttons
for (let button of numButtons) {
    button.addEventListener("click", () => {
        input.value += button.id;
    });
}

delButton.addEventListener("click", () => {
    input.value = input.value.slice(0, -1);
});
signButton.addEventListener("click", () => {
    input.value *= -1;
});
comaButton.addEventListener("click", () => {
    if (!input.value.includes('.')) {
        input.value += ".";
    }
});
enterButton.addEventListener("click", () => {
    inputCheck(input.value, equation[3]);
});

// Add keyboard support for all buttons
document.querySelectorAll('.button').forEach(button => {
    button.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            button.click();
        }
    });
});

// keyboard buttons
window.addEventListener("keydown", function (evt) {
    // Only handle calculator keys when focus is on input or no specific element
    const activeElement = document.activeElement;
    const isOnInput = activeElement === input;
    const isOnButton = activeElement.classList.contains('button');
    
    // Don't interfere with button keyboard navigation
    if (isOnButton && (evt.key === 'Enter' || evt.key === ' ')) {
        return; // Let button handler deal with it
    }
    
    // Prevent default behavior for calculator keys when on input
    if (isOnInput && ['1','2','3','4','5','6','7','8','9','0','.',',','-','Backspace','Delete'].includes(evt.key)) {
        evt.preventDefault();
    }
    
    switch (evt.key) {
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
        case "8":
        case "9":
        case "0":
            if (isOnInput) input.value += evt.key;
            break;
        case ".":
        case ",":
            if (isOnInput && !input.value.includes('.')) {
                input.value += ".";
            }
            break;
        case "-":
            if (isOnInput && input.value) {
                input.value *= -1;
            }
            break;
        case "Backspace":
        case "Delete":
            if (isOnInput) input.value = input.value.slice(0, -1);
            break;
        case "Enter":
            if (isOnInput) {
                inputCheck(input.value, equation[3]);
            }
            break;
        case "ArrowUp":
            // Navigate to level buttons
            easyButton.focus();
            break;
        case "ArrowDown":
            // Navigate to operator buttons
            sumButton.focus();
            break;
    }
});

// functions
function inputCheck(value, result) {
    if (result == value) {
        announceMessage("Dobrze! Poprawna odpowiedź.");
        message.classList.add("correct");
        message.classList.remove("wrong");
        wrongAttempts = 0;
        hintContainer.classList.add('hidden');
        hintContainer.classList.remove('visible');
        equation = equationGen(maxRange, difficultyLevel, equationType);
        equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
        input.value = "";
        
        setTimeout(() => {
            equationDisplay.setAttribute('aria-label', `Nowe równanie: ${equation[0]} ${equation[1]} ${equation[2]} =`);
        }, 100);
    } else {
        wrongAttempts++;
        announceMessage("Trzeba poprawić! Spróbuj ponownie.");
        message.classList.add("wrong");
        message.classList.remove("correct");
        input.value = "";
        
        if (wrongAttempts >= 3) {
            hintText.textContent = result;
            hintText.classList.add('blurred');
            hintToggle.classList.remove('revealed');
            hintContainer.classList.remove('hidden');
            hintContainer.classList.add('visible');
        }
    }
}

function equationGen(maxNumber, difficulty, equationType) {
    if (maxNumber < 2) {
        throw new Error("maxNumber must be at least 2.");
    }

    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function isValid(num1, num2, result) {
        return num1 <= maxNumber && num2 <= maxNumber && result <= maxNumber;
    }

    let num1, num2, result;
    let attempts = 0;
    const maxAttempts = 1000;

    switch (equationType) {
        case "sum": {
            while (attempts < maxAttempts) {
                if (difficulty === "easy") {
                    result = randomInt(2, Math.min(maxNumber, 20));
                    num1 = randomInt(1, result - 1);
                    num2 = result - num1;
                } else if (difficulty === "advanced") {
                    num1 = randomInt(10, Math.min(999, maxNumber));
                    num2 = randomInt(10, Math.min(99, maxNumber));
                    result = num1 + num2;
                } else {
                    num1 = randomInt(10, Math.min(999, maxNumber));
                    num2 = randomInt(10, Math.min(999, maxNumber));
                    result = num1 + num2;
                }
                
                if (isValid(num1, num2, result)) {
                    return [num1, "+", num2, result];
                }
                attempts++;
            }
            throw new Error("Could not generate valid sum equation");
        }
        case "sub": {
            while (attempts < maxAttempts) {
                if (difficulty === "easy") {
                    result = randomInt(1, Math.min(maxNumber - 1, 19));
                    num2 = randomInt(1, Math.min(maxNumber - result, 20));
                    num1 = result + num2;
                } else if (difficulty === "advanced") {
                    num1 = randomInt(10, Math.min(999, maxNumber));
                    num2 = randomInt(10, Math.min(99, Math.min(num1, maxNumber)));
                    result = num1 - num2;
                } else {
                    num1 = randomInt(10, Math.min(999, maxNumber));
                    num2 = randomInt(10, Math.min(999, Math.min(num1, maxNumber)));
                    result = num1 - num2;
                }
                
                if (isValid(num1, num2, result) && result >= 0) {
                    return [num1, "-", num2, result];
                }
                attempts++;
            }
            throw new Error("Could not generate valid subtraction equation");
        }
        case "mult": {
            while (attempts < maxAttempts) {
                if (difficulty === "easy") {
                    num1 = randomInt(1, 10);
                    num2 = randomInt(1, 10);
                    result = num1 * num2;
                } else if (difficulty === "advanced") {
                    num1 = randomInt(10, Math.min(999, maxNumber));
                    num2 = randomInt(2, Math.min(99, maxNumber));
                    result = num1 * num2;
                } else {
                    num1 = randomInt(10, Math.min(999, maxNumber));
                    num2 = randomInt(10, Math.min(999, maxNumber));
                    result = num1 * num2;
                }
                
                if (isValid(num1, num2, result)) {
                    return [num1, "×", num2, result];
                }
                attempts++;
            }
            throw new Error("Could not generate valid multiplication equation");
        }
        case "div": {
            while (attempts < maxAttempts) {
                if (difficulty === "easy") {
                    result = randomInt(1, 10);
                    num2 = randomInt(1, 10);
                    num1 = result * num2;
                } else if (difficulty === "advanced") {
                    result = randomInt(2, Math.min(99, maxNumber));
                    num2 = randomInt(2, Math.min(99, maxNumber));
                    num1 = result * num2;
                } else {
                    result = randomInt(2, Math.min(999, maxNumber));
                    num2 = randomInt(2, Math.min(99, maxNumber));
                    num1 = result * num2;
                }
                
                if (isValid(num1, num2, result) && num2 !== 0) {
                    return [num1, "÷", num2, result];
                }
                attempts++;
            }
            throw new Error("Could not generate valid division equation");
        }
        default:
            throw new Error("Invalid equation type");
    }
}

function lvChange(range) {
    equation = equationGen(maxRange, difficultyLevel, equationType);
    equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
    announceMessage(`Zmieniono zakres do ${range}`);
}

function typeChange(eqType) {
    equationType = eqType;
    equation = equationGen(maxRange, difficultyLevel, equationType);
    equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
    switch (eqType) {
        case "sum":
            announceMessage("Zmieniono na dodawanie");
            break;
        case "sub":
            announceMessage("Zmieniono na odejmowanie");
            break;
        case "mult":
            announceMessage("Zmieniono na mnożenie");
            break;
        case "div":
            announceMessage("Zmieniono na dzielenie");
            break;
        default:
            announceMessage("Błąd zmiany działania");
            break;
    }
}

// Modal handling
function openSettingsModal() {
    settingsModal.showModal();
    maxRangeInput.focus();
}

function closeSettingsModal() {
    settingsModal.close();
    input.focus();
}

settingsButton.addEventListener('click', openSettingsModal);
modalOkBtn.addEventListener('click', closeSettingsModal);

settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        closeSettingsModal();
    }
});

difficultyRadios.forEach(radio => {
    radio.addEventListener('change', () => {
        difficultyLevel = radio.value;
        wrongAttempts = 0;
        hintContainer.classList.add('hidden');
        hintContainer.classList.remove('visible');
        updateActiveButtons();
        equation = equationGen(maxRange, difficultyLevel, equationType);
        equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
        const difficultyNames = {
            'easy': 'Łatwy',
            'advanced': 'Zaawansowany',
            'master': 'Mistrz'
        };
        announceMessage(`Poziom trudności: ${difficultyNames[difficultyLevel]}`);
    });
});

maxRangeInput.addEventListener('input', () => {
    const newValue = parseInt(maxRangeInput.value);
    if (newValue >= 10 && newValue <= 9999) {
        maxRange = newValue;
        wrongAttempts = 0;
        hintContainer.classList.add('hidden');
        hintContainer.classList.remove('visible');
        updateActiveButtons();
        equation = equationGen(maxRange, difficultyLevel, equationType);
        equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
        announceMessage(`Zakres zmieniony na ${maxRange}`);
    }
});

hintToggle.addEventListener('click', () => {
    const isBlurred = hintText.classList.contains('blurred');
    
    if (isBlurred) {
        hintText.classList.remove('blurred');
        hintToggle.classList.add('revealed');
        hintToggle.setAttribute('aria-label', 'Ukryj podpowiedź');
    } else {
        hintText.classList.add('blurred');
        hintToggle.classList.remove('revealed');
        hintToggle.setAttribute('aria-label', 'Pokaż podpowiedź');
    }
});

// Test function - call from console: generateTestExamples()
window.generateTestExamples = function() {
    const difficulties = ['easy', 'advanced', 'master'];
    const operations = ['sum', 'sub', 'mult', 'div'];
    const testRanges = { 'easy': 20, 'advanced': 100, 'master': 500 };
    
    console.log('=== BRAIN STRETCHER - PRZYKŁADOWE DZIAŁANIA ===\n');
    
    difficulties.forEach(diff => {
        const range = testRanges[diff];
        console.log(`\n--- POZIOM: ${diff.toUpperCase()} (zakres: ${range}) ---`);
        
        operations.forEach(op => {
            const opNames = { 'sum': 'Dodawanie', 'sub': 'Odejmowanie', 'mult': 'Mnożenie', 'div': 'Dzielenie' };
            console.log(`\n${opNames[op]}:`);
            
            for (let i = 0; i < 10; i++) {
                try {
                    const eq = equationGen(range, diff, op);
                    console.log(`  ${i + 1}. ${eq[0]} ${eq[1]} ${eq[2]} = ${eq[3]}`);
                } catch (error) {
                    console.log(`  ${i + 1}. Błąd: ${error.message}`);
                }
            }
        });
    });
    
    console.log('\n=== KONIEC TESTÓW ===');
};

// Initialize focus on input for better keyboard accessibility
window.addEventListener('load', () => {
    input.focus();
});
