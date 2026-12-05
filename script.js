
// CODE CALCULATOR STUDIO 3.0
// Main website functionality

// 1. BASIC CALCULATOR
function openCalculator() {
    const first = Number(prompt("Enter your first number:"));

    if (!Number.isFinite(first)) {
        alert("Please enter a valid number.");
        return;
    }

    const operator = prompt("Choose an operation: +, -, *, /");

    if (!["+", "-", "*", "/"].includes(operator)) {
        alert("Invalid operation.");
        return;
    }

    const second = Number(prompt("Enter your second number:"));

    if (!Number.isFinite(second)) {
        alert("Please enter a valid number.");
        return;
    }

    if (operator === "/" && second === 0) {
        alert("You cannot divide by zero.");
        return;
    }

    let answer;

    switch (operator) {
        case "+":
            answer = first + second;
            break;
        case "-":
            answer = first - second;
            break;
        case "*":
            answer = first * second;
            break;
        case "/":
            answer = first / second;
            break;
    }

    alert("Your answer is: " + answer);
}


// 2. CBC PERCENTAGE CALCULATOR
function openCBC() {
    const score = Number(prompt("Enter the marks obtained:"));

    if (!Number.isFinite(score)) {
        alert("Enter a valid score.");
        return;
    }

    const total = Number(prompt("Enter the total possible marks:"));

    if (!Number.isFinite(total) || total <= 0) {
        alert("Enter a valid total greater than zero.");
        return;
    }

    if (score < 0 || score > total) {
        alert("Your score must be between zero and the total marks.");
        return;
    }

    const percentage = (score / total) * 100;

    alert(
        "CBC Performance Calculator\n\n" +
        "Marks obtained: " + score + "\n" +
        "Total marks: " + total + "\n" +
        "Percentage: " + percentage.toFixed(2) + "%"
    );
}


// 3. REVISION CENTRE
function openRevision() {
    const subject = prompt(
        "Which subject would you like to revise?"
    );

    if (subject && subject.trim() !== "") {
        alert(
            "Welcome to the Revision Centre!\n\n" +
            "Selected subject: " + subject +
            "\n\nMore revision notes and practice questions " +
            "will be added in upcoming updates."
        );
    }
}


// 4. AI STUDY TUTOR
function openTutor() {
    alert(
        "Welcome to the AI Study Tutor!\n\n" +
        "Our AI tutor interface is planned for a future update. " +
        "A real AI service still needs to be connected."
    );
}

console.log("Code Calculator Studio 3.0 loaded successfully!");

