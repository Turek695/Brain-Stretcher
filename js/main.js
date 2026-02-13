// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('./sw.js')
            .then(function(registration) {
                console.log('Service Worker registered successfully:', registration.scope);
                
                // Checking for updates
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

// Accessibility: Announce messages to screen readers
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
let equationLevel = 1;
let equationType = "sum";
let equation = equationGen(equationLevel, equationType);
equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
announceMessage("Witaj! Wybierz poziom trudności i działanie.");

// screen buttons
easyButton.addEventListener("click", () => {
    if (equationLevel !== 1) {
        lvChange(1);
    }
});
mediumButton.addEventListener("click", () => {
    if (equationLevel !== 2) {
        lvChange(2);
    }
});
hardButton.addEventListener("click", () => {
    if (equationLevel !== 3) {
        lvChange(3);
    }
});
sumButton.addEventListener("click", () => {
    if (equationType !== "sum") {
        typeChange("sum");
    }
});
subButton.addEventListener("click", () => {
    if (equationType !== "sub") {
        typeChange("sub");
    }
});
multButton.addEventListener("click", () => {
    if (equationType !== "mult") {
        typeChange("mult");
    }
});
divButton.addEventListener("click", () => {
    if (equationType !== "div") {
        typeChange("div");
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
        equation = equationGen(equationLevel, equationType);
        equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
        input.value = "";
        
        // Announce new equation for screen readers
        setTimeout(() => {
            equationDisplay.setAttribute('aria-label', `Nowe równanie: ${equation[0]} ${equation[1]} ${equation[2]} =`);
        }, 100);
    } else {
        announceMessage("Trzeba poprawić! Spróbuj ponownie.");
        message.classList.add("wrong");
        message.classList.remove("correct");
        input.value = "";
        
        // Announce correct answer for better learning
        setTimeout(() => {
            announceMessage(`Poprawna odpowiedź to: ${result}`);
        }, 2000);
    }
}

function equationGen(eqLevel, equationType) {
    maxNumber = { 1: 30, 2: 60, 3: 100 }[eqLevel];
    // Helper: returns a random integer between min and max (inclusive)
    if (maxNumber < 2) {
        throw new Error("maxNumber must be at least 2.");
    }

    // Helper: returns a random integer between min and max (inclusive)
    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    switch (equationType) {
        case "sum": {
            // Choose a target sum uniformly in [2, maxNumber]
            const result = randomInt(2, maxNumber);
            // Pick num1 uniformly in [1, result-1] (num1 and num2 will be natural)
            const num1 = randomInt(1, result - 1);
            const num2 = result - num1;
            return [num1, "+", num2, result];
        }
        case "sub": {
            // Pick result uniformly in [1, maxNumber - 1]
            const result = randomInt(1, maxNumber - 1);
            // Pick num2 uniformly in [1, maxNumber - result] to ensure num1 = result + num2 ≤ maxNumber
            const num2 = randomInt(1, maxNumber - result);
            const num1 = result + num2;
            return [num1, "-", num2, result];
        }
        case "mult": {
            // For multiplication, num1 and num2 are natural numbers no greater than 10,
            // and their product (result) is ≤ maxNumber.
            const validPairs = [];
            for (let a = 1; a <= 10; a++) {
                for (let b = 1; b <= 10; b++) {
                    if (a * b <= maxNumber) {
                        validPairs.push([a, b]);
                    }
                }
            }
            if (validPairs.length === 0) {
                throw new Error(`No valid multiplication equations with maxNumber ${maxNumber}`);
            }
            const [num1, num2] = validPairs[randomInt(0, validPairs.length - 1)];
            const result = num1 * num2;
            return [num1, "×", num2, result];
        }
        case "div": {
            // For division, result and num2 (divisor) are natural numbers no greater than 10,
            // and num1 (dividend) = result * num2 is ≤ maxNumber.
            const validPairs = [];
            for (let res = 1; res <= 10; res++) {
                for (let divisor = 1; divisor <= 10; divisor++) {
                    const dividend = res * divisor;
                    if (dividend <= maxNumber) {
                        validPairs.push([dividend, divisor, res]);
                    }
                }
            }
            if (validPairs.length === 0) {
                throw new Error(`No valid division equations with maxNumber ${maxNumber}`);
            }
            const [num1, num2, result] = validPairs[randomInt(0, validPairs.length - 1)];
            return [num1, "÷", num2, result];
        }
        default:
            throw new Error("Invalid equation type");
    }
}

function lvChange(lv) {
    equationLevel = lv;
    equation = equationGen(equationLevel, equationType);
    equationDisplay.textContent = `${equation[0]} ${equation[1]} ${equation[2]} =`;
    
    switch (lv) {
        case 1:
            announceMessage("Zmieniono zakres do 30");
            break;
        case 2:
            announceMessage("Zmieniono zakres do 60");
            break;
        case 3:
            announceMessage("Zmieniono zakres do 100");
            break;
        default:
            announceMessage("Błąd zmiany zakresu");
            break;
    }
}

function typeChange(eqType) {
    equationType = eqType;
    equation = equationGen(equationLevel, equationType);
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

// Initialize focus on input for better keyboard accessibility
window.addEventListener('load', () => {
    input.focus();
});
