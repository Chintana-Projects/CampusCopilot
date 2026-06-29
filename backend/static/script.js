// ==========================
// Upload PDF
// ==========================
async function uploadPDF() {

    const fileInput = document.getElementById("pdfFile");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please choose a PDF.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    document.getElementById("uploadStatus").innerHTML = "Uploading...";

    try {

        const response = await fetch("/upload", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (data.error) {
            alert(data.error);
            return;
        }

        document.getElementById("uploadStatus").innerHTML =
            "✅ Uploaded: " + data.filename;

    } catch (err) {
        console.error(err);
        alert("Upload Failed");
    }
}


// ==========================
// Summary
// ==========================
async function generateSummary() {

    document.getElementById("summary").innerHTML =
        "<p>⏳ Generating Summary...</p>";

    try {

        const response = await fetch("/summary");
        const data = await response.json();

        if (!response.ok || data.error) {

            document.getElementById("summary").innerHTML =
                "<p style='color:red;'>Summary generation failed.</p>";

            alert(data.error);
            return;
        }

        // Display HTML returned by Flask
        document.getElementById("summary").innerHTML =
            data.summary;

    } catch (err) {

        console.error(err);

        document.getElementById("summary").innerHTML =
            "<p style='color:red;'>Unable to connect to server.</p>";
    }
}
// ==========================
// Quiz
// ==========================

let score = 0;
let totalQuestions = 0;
let answered = 0;
let quiz = [];

let correctAnswerIndex = -1;

async function generateQuiz() {

       document.getElementById("retryBtn").style.display = "none";
    document.getElementById("score").innerHTML = "";
    document.getElementById("quiz-result").innerHTML = "";

    document.getElementById("quiz-question").innerHTML = "Loading quiz...";
    document.getElementById("quiz-options").innerHTML = "";



    try {

        const response = await fetch("/quiz");
        const data = await response.json();

        console.log("Quiz Response:", data);

        if (!response.ok || data.error) {
            document.getElementById("quiz-question").innerHTML = "";
            alert(data.error || "Quiz generation failed");
            return;
        }

        document.getElementById("quiz-question").innerHTML =
            `<h3>${data.question}</h3>`;

        correctAnswerIndex = data.answer;

        const optionsDiv = document.getElementById("quiz-options");
        optionsDiv.innerHTML = "";

        data.options.forEach((opt, index) => {

            const btn = document.createElement("button");
            btn.innerText = opt;
            btn.style.display = "block";
            btn.style.margin = "8px 0";
            btn.style.width = "100%";

           btn.onclick = function () {

    // Disable all option buttons
    const buttons = optionsDiv.querySelectorAll("button");
    buttons.forEach(b => b.disabled = true);

    if (index === correctAnswerIndex) {
        score++;
        document.getElementById("quiz-result").innerHTML =
            "✅ Correct!";
    } else {
        document.getElementById("quiz-result").innerHTML =
            "❌ Wrong!<br><br>✅ Correct Answer: <b>" +
            data.options[correctAnswerIndex] +
            "</b>";
    }

    // Show current score
    document.getElementById("score").innerHTML =
        `🏆 Score: ${score}`;

    // Show Retry button
    document.getElementById("retryBtn").style.display = "inline-block";
};

            optionsDiv.appendChild(btn);
        });

    } catch (err) {
        console.error(err);
        alert("Unable to load quiz.");
    }
}
// ==========================
// Check Answer
// ==========================



// ==========================
// Mind Map
// ==========================
async function generateMindmap() {

    document.getElementById("mindmap").innerHTML =
        "Generating Mind Map...";

    const response = await fetch("/mindmap");
    const data = await response.json();

    if (data.error) {
        alert(data.error);
        return;
    }

    document.getElementById("mindmap").textContent =
        data.mindmap;
}


// ==========================
// Chat
// ==========================
async function askQuestion() {

    const question =
        document.getElementById("question").value;

    if (question.trim() === "") {
        alert("Enter a question");
        return;
    }

    document.getElementById("answer").innerHTML = "Thinking...";

    const response = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question })
    });

    const data = await response.json();

    if (data.error) {
        alert(data.error);
        return;
    }

    document.getElementById("answer").innerHTML = data.answer;
}