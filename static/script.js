let expression = "";
let lastResult = null;
let justCalculated = false;

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const factDisplay = document.getElementById("fact");

const buttons = document.querySelectorAll("button");



let audioContext = null;

function getAudioContext() {
    if (!audioContext) {
        audioContext = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();
    }

    return audioContext;
}


function playTone(
    frequency,
    duration,
    type = "sine",
    volume = 0.08
) {
    try {

        const audio = getAudioContext();

        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(
            volume,
            audio.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audio.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();

        oscillator.stop(
            audio.currentTime + duration
        );

    } catch (error) {
      
    }
}


function playNumberSound() {
    playTone(500, 0.07, "sine", 0.06);
}


function playOperatorSound() {
    playTone(300, 0.10, "triangle", 0.07);
}


function playEqualsSound() {

    playTone(
        700,
        0.10,
        "square",
        0.06
    );

    setTimeout(() => {

        playTone(
            900,
            0.12,
            "square",
            0.05
        );

    }, 80);
}


function playBackspaceSound() {
    playTone(
        220,
        0.08,
        "sawtooth",
        0.04
    );
}


function playClearSound() {

    playTone(
        180,
        0.12,
        "triangle",
        0.07
    );

    setTimeout(() => {

        playTone(
            120,
            0.15,
            "triangle",
            0.05
        );

    }, 80);
}


function playErrorSound() {

    playTone(
        150,
        0.15,
        "sawtooth",
        0.08
    );

    setTimeout(() => {

        playTone(
            100,
            0.18,
            "sawtooth",
            0.06
        );

    }, 100);
}



function formatExpression(value) {

    return value
        .replaceAll("**", "^")
        .replaceAll("*", "×")
        .replaceAll("/", "÷")
        .replaceAll("-", "−");
}


function updateDisplay() {

    if (expression === "") {

        expressionDisplay.textContent = "0";

    } else {

        expressionDisplay.textContent =
            formatExpression(expression);
    }
}



function clearCalculator() {

    expression = "";
    lastResult = null;
    justCalculated = false;

    expressionDisplay.textContent = "0";
    resultDisplay.textContent = "0";

    factDisplay.textContent =
        "Your calculator is waiting for a question.";

    playClearSound();
}



function deleteLastCharacter() {

    if (expression.length === 0) {
        return;
    }

    expression =
        expression.slice(0, -1);

    justCalculated = false;

    updateDisplay();

    playBackspaceSound();
}



async function calculateExpression() {

    if (!expression) {
        return;
    }

    try {

        const response = await fetch(
            "/calculate",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    expression: expression
                })
            }
        );


        const data =
            await response.json();


        if (!response.ok) {

            resultDisplay.textContent =
                "Error";

            factDisplay.textContent =
                data.error ||
                "Invalid expression.";

            playErrorSound();

            return;
        }


        lastResult = data.result;

        resultDisplay.textContent =
            data.result;


        if (data.comment && data.fact) {

            factDisplay.textContent =
                data.comment +
                " " +
                data.fact;

        } else if (data.comment) {

            factDisplay.textContent =
                data.comment;

        } else if (data.fact) {

            factDisplay.textContent =
                data.fact;
        }


        justCalculated = true;

        playEqualsSound();

    } catch (error) {

        resultDisplay.textContent =
            "Error";

        factDisplay.textContent =
            "Could not connect to Python.";

        playErrorSound();
    }
}


function handleInput(value) {


    if (value === "AC" ||
        value === "Escape") {

        clearCalculator();

        return;
    }



    if (
        value === "⌫" ||
        value === "Backspace"
    ) {

        deleteLastCharacter();

        return;
    }



    if (
        value === "=" ||
        value === "Enter"
    ) {

        calculateExpression();

        return;
    }



    if (/^[0-9]$/.test(value)) {

        if (justCalculated) {

            expression = value;

            justCalculated = false;

            updateDisplay();

            playNumberSound();

            return;
        }


        expression += value;

        updateDisplay();

        playNumberSound();

        return;
    }



    if (value === ".") {

        if (justCalculated) {

            expression = "0.";

            justCalculated = false;

            updateDisplay();

            playNumberSound();

            return;
        }


        expression += ".";

        updateDisplay();

        playNumberSound();

        return;
    }


    if (
        ["+", "-", "*", "/"].includes(value)
    ) {

        if (justCalculated) {

            expression =
                String(lastResult);

            justCalculated = false;
        }


        if (expression.length > 0) {

            const lastCharacter =
                expression[
                    expression.length - 1
                ];


            if (
                ["+", "-", "*", "/"]
                    .includes(lastCharacter)
            ) {

                expression =
                    expression.slice(0, -1);
            }
        }


        expression += value;

        updateDisplay();

        playOperatorSound();

        return;
    }
}


const pressColors = [
    "#ff4d6d",
    "#ff9f1c",
    "#ffd60a",
    "#2ec4b6",
    "#00bbf9",
    "#4361ee",
    "#8338ec",
    "#f72585"
];


function getRandomPressColor() {

    const randomIndex =
        Math.floor(
            Math.random() *
            pressColors.length
        );

    return pressColors[randomIndex];
}


function pressButton(button) {

    const randomColor =
        getRandomPressColor();

    button.style.setProperty(
        "--pressed-color",
        randomColor
    );

    button.classList.add("pressed");
}


function releaseButton(button) {

    button.classList.remove("pressed");

    button.style.removeProperty(
        "--pressed-color"
    );
}


buttons.forEach(button => {

    button.addEventListener(
        "mousedown",
        () => {

            pressButton(button);

        }
    );


    button.addEventListener(
        "mouseup",
        () => {

            releaseButton(button);

        }
    );


    button.addEventListener(
        "mouseleave",
        () => {

            releaseButton(button);

        }
    );


    button.addEventListener(
        "click",
        () => {

            const value =
                button.dataset.key;

            handleInput(value);

        }
    );

});


buttons.forEach(button => {

    button.addEventListener(
        "touchstart",
        () => {

            pressButton(button);

        },
        { passive: true }
    );


    button.addEventListener(
        "touchend",
        () => {

            releaseButton(button);

        },
        { passive: true }
    );

});



document.addEventListener(
    "keydown",
    event => {

        if (event.repeat) {
            return;
        }


        let key = event.key;




        if (
            /^Numpad[0-9]$/
                .test(event.code)
        ) {

            key =
                event.code
                    .replace("Numpad", "");
        }


        if (event.code === "NumpadAdd") {
            key = "+";
        }

        if (event.code === "NumpadSubtract") {
            key = "-";
        }

        if (event.code === "NumpadMultiply") {
            key = "*";
        }

        if (event.code === "NumpadDivide") {
            key = "/";
        }

        if (event.code === "NumpadDecimal") {
            key = ".";
        }

        if (event.code === "NumpadEnter") {
            key = "Enter";
        }


       
        if (
            [
                "Backspace",
                "Enter",
                "Escape",
                "+",
                "-",
                "*",
                "/",
                "."
            ].includes(key)
        ) {

            event.preventDefault();

        }


        const button =
            document.querySelector(
                `[data-key="${key}"]`
            );


        if (!button) {
            return;
        }



        pressButton(button);


      

        handleInput(key);

    }
);



document.addEventListener(
    "keyup",
    event => {

        let key = event.key;


        if (
            /^Numpad[0-9]$/
                .test(event.code)
        ) {

            key =
                event.code
                    .replace("Numpad", "");
        }


        if (event.code === "NumpadAdd") {
            key = "+";
        }

        if (event.code === "NumpadSubtract") {
            key = "-";
        }

        if (event.code === "NumpadMultiply") {
            key = "*";
        }

        if (event.code === "NumpadDivide") {
            key = "/";
        }

        if (event.code === "NumpadDecimal") {
            key = ".";
        }

        if (event.code === "NumpadEnter") {
            key = "Enter";
        }


        const button =
            document.querySelector(
                `[data-key="${key}"]`
            );


        if (!button) {
            return;
        }


        releaseButton(button);

    }
);