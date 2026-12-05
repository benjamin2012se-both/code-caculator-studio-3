/* =========================================
   CODE CALCULATOR STUDIO 3.0
   INTERACTIVE PLATFORM ENGINE
========================================= */


// 1. WORKSPACE NAVIGATION

function showPage(pageId) {
    const pages = document.querySelectorAll(".page");

    pages.forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");

        // Update the browser address
        if (pageId === "relaxation") {
            history.pushState(null, "", "/relaxation");
        } else if (pageId === "home") {
            history.pushState(null, "", "/");
        } else {
            history.pushState(null, "", "/#" + pageId);
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

// Open the correct page when someone visits a direct link
function loadDirectPage() {
    const path = window.location.pathname.toLowerCase();

    if (path.replace(/\/+$/, "") === "/relaxation") {
        showPage("relaxation");
    } else {
        const hash = window.location.hash.replace("#", "");
        const validPages = [
            "home", "calculator", "cbc", "revision", "tutor"
        ];

        showPage(validPages.includes(hash) ? hash : "home");
    }
}

// Support browser back and forward buttons
window.addEventListener("popstate", loadDirectPage);



// 2. SCIENTIFIC CALCULATOR

let calcExpression = "";
let calcFinished = false;

function updateCalculator() {
    const screen = document.getElementById("calc-screen");
    if (screen) screen.value = calcExpression || "0";
}

function calcAppend(value) {
    if (calcFinished && /[0-9.(]/.test(value[0] || "")) {
        calcExpression = "";
    }

    calcFinished = false;

    if (calcExpression.length > 100) return;

    calcExpression += value;
    updateCalculator();
}

function calcClear() {
    calcExpression = "";
    calcFinished = false;
    updateCalculator();

    document.getElementById("calc-history").textContent =
        "Ready for calculation";
}

function calcDelete() {
    calcExpression = calcExpression.slice(0, -1);
    calcFinished = false;
    updateCalculator();
}

// Safe mathematical expression parser.
// No JavaScript eval() is used.

function evaluateExpression(expression) {
    expression = expression
        .replace(/Math\.PI/g, "pi")
        .replace(/Math\.sqrt/g, "sqrt")
        .replace(/Math\.pow/g, "pow");

    const tokens = expression.match(
        /(?:\d+(?:\.\d*)?|\.\d+)|(?:sin|cos|tan|sqrt|pow|pi)|[+\-*/^%(),]/g
    );

    if (!tokens || tokens.join("") !== expression.replace(/\s/g, "")) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function peek() {
        return tokens[position];
    }

    function take() {
        return tokens[position++];
    }

    function expressionRule() {
        let value = term();

        while (peek() === "+" || peek() === "-") {
            const operator = take();
            const right = term();
            value = operator === "+" ? value + right : value - right;
        }

        return value;
    }

    function term() {
        let value = power();

        while (peek() === "*" || peek() === "/") {
            const operator = take();
            const right = power();

            if (operator === "/" && right === 0) {
                throw new Error("Cannot divide by zero");
            }

            value = operator === "*" ? value * right : value / right;
        }

        return value;
    }

    function power() {
        let value = unary();

        if (peek() === "^") {
            take();
            value = Math.pow(value, power());
        }

        return value;
    }

    function unary() {
        if (peek() === "+") {
            take();
            return unary();
        }

        if (peek() === "-") {
            take();
            return -unary();
        }

        return postfix();
    }

    function postfix() {
        let value = primary();

        while (peek() === "%") {
            take();
            value /= 100;
        }

        return value;
    }

    function primary() {
        const token = take();

        if (token === "(") {
            const value = expressionRule();

            if (take() !== ")") {
                throw new Error("Missing closing bracket");
            }

            return value;
        }

        if (["sin", "cos", "tan", "sqrt", "pow"].includes(token)) {
            if (take() !== "(") {
                throw new Error("Missing function bracket");
            }

            const first = expressionRule();

            let second;

            if (token === "pow") {
                if (take() !== ",") {
                    throw new Error("Use a comma in pow()");
                }

                second = expressionRule();
            }

            if (take() !== ")") {
                throw new Error("Missing closing bracket");
            }

            if (token === "sqrt") return Math.sqrt(first);
            if (token === "pow") return Math.pow(first, second);

            const radians = first * Math.PI / 180;

            if (token === "sin") return Math.sin(radians);
            if (token === "cos") return Math.cos(radians);
            if (token === "tan") return Math.tan(radians);
        }

        if (token === "pi") return Math.PI;

        if (token && /^(\d+\.?\d*|\.\d+)$/.test(token)) {
            return Number(token);
        }

        throw new Error("Invalid calculation");
    }

    const answer = expressionRule();

    if (position !== tokens.length || !Number.isFinite(answer)) {
        throw new Error("Invalid calculation");
    }

    return answer;
}

function calcCalculate() {
    if (!calcExpression) return;

    try {
        const original = calcExpression;
        const answer = evaluateExpression(original);

        document.getElementById("calc-history").textContent =
            original.replace(/\*/g, "×").replace(/\//g, "÷") + " =";

        calcExpression = String(Number(answer.toPrecision(12)));
        calcFinished = true;
        updateCalculator();

    } catch (error) {
        document.getElementById("calc-history").textContent =
            "Please check your expression.";

        calcExpression = "";
        updateCalculator();
    }
}


// 3. CBC AVERAGE CALCULATOR

function addSubject() {
    const container = document.getElementById("subject-list");

    const row = document.createElement("div");
    row.className = "subject-row";

    row.innerHTML = `
        <input class="subject-name" placeholder="Subject">
        <input class="subject-score" type="number"
            min="0" placeholder="Marks">
        <input class="subject-total" type="number"
            min="1" placeholder="Out of">
    `;

    container.appendChild(row);
}

function calculateCBC() {
    const rows = document.querySelectorAll(".subject-row");

    let totalScore = 0;
    let totalPossible = 0;
    let subjects = 0;

    for (const row of rows) {
        const name = row.querySelector(".subject-name").value.trim();
        const scoreInput = row.querySelector(".subject-score").value;
        const totalInput = row.querySelector(".subject-total").value;

        if (!name && !scoreInput && !totalInput) continue;

        const score = Number(scoreInput);
        const total = Number(totalInput);

        if (
            !name ||
            scoreInput === "" ||
            totalInput === "" ||
            !Number.isFinite(score) ||
            !Number.isFinite(total) ||
            total <= 0 ||
            score < 0 ||
            score > total
        ) {
            alert("Please check every subject and enter valid marks.");
            return;
        }

        totalScore += score;
        totalPossible += total;
        subjects++;
    }

    if (subjects === 0 || totalPossible === 0) {
        alert("Please enter at least one subject.");
        return;
    }

    const average = (totalScore / totalPossible) * 100;

    const name =
        document.getElementById("student-name").value.trim();

    document.getElementById("cbc-result").innerHTML = `
        <h2>Academic Performance Report</h2>
        <p>Student: ${escapeHTML(name || "Student")}</p>
        <p>Subjects entered: ${subjects}</p>
        <p>Total marks: ${totalScore} / ${totalPossible}</p>
        <h1>${average.toFixed(2)}%</h1>
        <p>Overall percentage average</p>
        <button class="secondary-btn" onclick="window.print()">
            Print Report
        </button>
    `;
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// 4. REVISION CENTRE

function openRevisionSubject(subject) {
    const content = document.getElementById("revision-content");

    content.innerHTML = `
        <span class="eyebrow">YOUR CLASSROOM</span>
        <h2>${escapeHTML(subject)} Revision</h2>
        <p>Welcome to your ${escapeHTML(subject)} learning area.</p>

        <div class="revision-options">
            <h3>Learning activities</h3>
            <p>📖 Study notes: Subject notes will be added here.</p>
            <p>✍️ Practice questions: Exercises will be added here.</p>
            <p>🎯 Self-assessment: Interactive quizzes will be added here.</p>
        </div>

        <button class="primary-btn"
            onclick="showPage('home')">
            Return to Dashboard
        </button>
    `;

    content.scrollIntoView({ behavior: "smooth", block: "center" });
}


// 5. AI STUDY TUTOR PREVIEW

const tutorForm = document.getElementById("tutor-form");

tutorForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const input = document.getElementById("tutor-input");
    const messages = document.getElementById("chat-messages");

    const question = input.value.trim();

    if (!question) return;

    const userMessage = document.createElement("div");
    userMessage.className = "message user-message";
    userMessage.textContent = question;

    messages.appendChild(userMessage);

    const reply = document.createElement("div");
    reply.className = "message tutor-message";

    reply.textContent =
        "Thank you for your question! This tutor is currently a preview. " +
        "A real AI connection will be added in a future update so that " +
        "I can explain topics, answer questions and help with revision.";

    messages.appendChild(reply);

    input.value = "";
    messages.scrollTop = messages.scrollHeight;
});


// 6. STARTUP

document.addEventListener("DOMContentLoaded", function() {
    updateCalculator();
    loadDirectPage();

    console.log("Code Calculator Studio 3.0 is ready!");
});
