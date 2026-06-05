
from flask import Flask, request, jsonify
from flask_cors import CORS
import fitz
import ollama

app = Flask(__name__)
CORS(app)

# Store extracted notes
notes_storage = ""


@app.route("/")
def home():
    return jsonify({
        "message": "CampusCopilot Backend Running"
    })


# =====================================
# PDF UPLOAD
# =====================================

@app.route("/upload", methods=["POST"])
def upload():
    global notes_storage

    try:
        file = request.files.get("file")

        if not file:
            return jsonify({
                "error": "No PDF file received"
            }), 400

        file_bytes = file.read()

        if not file_bytes:
            return jsonify({
                "error": "Uploaded file is empty"
            }), 400

        pdf = fitz.open(stream=file_bytes, filetype="pdf")

        text = ""

        for page in pdf:
            text += page.get_text()

        pdf.close()

        if not text.strip():
            return jsonify({
                "error": "No readable text found in PDF. PDF may be scanned."
            }), 400

        # Limit stored notes
        notes_storage = text[:3000]

        return jsonify({
            "message": "PDF uploaded successfully",
            "characters": len(notes_storage)
        })

    except Exception as e:
        print("UPLOAD ERROR:", e)

        return jsonify({
            "error": "Upload failed",
            "details": str(e)
        }), 500


# =====================================
# SUMMARY
# =====================================

@app.route("/summary", methods=["GET"])
def summary():
    global notes_storage

    if not notes_storage:
        return jsonify({
            "error": "Please upload a PDF first"
        }), 400

    try:
        response = ollama.chat(
            model="llama3.2",
            messages=[
                {
                    "role": "user",
                    "content": f"""

Create a clean study summary from the notes.


Format EXACTLY in Markdown:

# 📚 Study Summary

## 📖 Overview
Brief overview of the topic.

## 🎯 Key Concepts
- Concept 1
- Concept 2
- Concept 3

## 📚 Important Definitions
### Definition 1
Explanation

### Definition 2
Explanation

## ✅ Advantages
- Point 1
- Point 2

## ⚠️ Disadvantages
- Point 1
- Point 2

## 📝 Exam Tips
- Important point
- Frequently asked topic

Keep the summary concise and student-friendly.
"""
                }
            ]
        )

        return jsonify({
            "summary": response["message"]["content"]
        })

    except Exception as e:
        print("SUMMARY ERROR:", e)

        return jsonify({
            "error": "Summary generation failed",
            "details": str(e)
        }), 500


# =====================================
# QUIZ
# =====================================

@app.route("/quiz", methods=["GET"])
def quiz():
    global notes_storage

    if not notes_storage:
        return jsonify({
            "error": "Please upload a PDF first"
        }), 400

    try:
        response = ollama.chat(
    model='llama3.2',
    messages=[{
        'role': 'user',
        'content': f"""
You are a quiz generator.

IMPORTANT RULES:

1. Return ONLY valid Markdown.
2. Do NOT write explanations before or after the quiz.
3. Every question must start with ###.
4. Every option must be on a new line.
5. Use exactly this format.
6. Generate exactly 5 MCQs and 5 Short Questions.
7. Never put multiple options on the same line.

FORMAT:

# 🧠 Quiz

## 📌 MCQs

### 1. Question?

- A) Option A
- B) Option B
- C) Option C
- D) Option D

✅ **Correct Answer:** B

---

### 2. Question?

- A) Option A
- B) Option B
- C) Option C
- D) Option D

✅ **Correct Answer:** A

---

### 3. Question?

- A) Option A
- B) Option B
- C) Option C
- D) Option D

✅ **Correct Answer:** D

---

### 4. Question?

- A) Option A
- B) Option B
- C) Option C
- D) Option D

✅ **Correct Answer:** C

---

### 5. Question?

- A) Option A
- B) Option B
- C) Option C
- D) Option D

✅ **Correct Answer:** B

## ✏️ Short Questions

1. Question

2. Question

3. Question

4. Question

5. Question

## ✅ Answer Key

1. B

2. A

3. D

4. C

5. B

NOTES:

{notes_storage}
"""
    }]
)

        return jsonify({
            "quiz": response["message"]["content"]
        })

    except Exception as e:
        print("QUIZ ERROR:", str(e))

        return jsonify({
            "error": "Quiz generation failed",
            "details": str(e)
        }), 500
# =====================================
# CHAT
# =====================================
@app.route("/mindmap", methods=["GET"])
def mindmap():
    global notes_storage

    if not notes_storage:
        return jsonify({
            "error": "Upload PDF first"
        }), 400

    try:
        response = ollama.chat(
            model="llama3.2",
            messages=[{
                "role": "user",
                "content": f"""
Convert the notes into a TEXT TREE.

STRICT RULES:

1. NEVER write:
   - mindmap
   - root()
   - ```mermaid
   - Mermaid syntax

2. Use ONLY these symbols:
   ├──
   └──
   │

3. Return ONLY the tree.

4. No explanations.

5. Example format:

Web Technology
├── CSS
│   ├── Selectors
│   ├── Font Properties
│   └── Box Model
└── JavaScript
    ├── Variables
    ├── Functions
    └── Expressions

Generate the tree from these notes:

{notes_storage}
"""
            }]
        )

        return jsonify({
            "mindmap": response["message"]["content"]
        })

    except Exception as e:
        print("MINDMAP ERROR:", e)
        return jsonify({
            "error": "Mindmap generation failed",
            "details": str(e)
        }), 500
@app.route("/chat", methods=["POST"])
def chat():
    global notes_storage

    if not notes_storage:
        return jsonify({
            "error": "Please upload a PDF first"
        }), 400

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "No JSON data received"
        }), 400

    question = data.get("question", "").strip()

    if not question:
        return jsonify({
            "error": "Question is required"
        }), 400

    try:
        response = ollama.chat(
            model='llama3.2',
            messages=[
                {
                    "role": "user",
                    "content": f"""
You are a study assistant.

Answer ONLY using the notes below.

If the answer is not present in the notes, reply:

"I could not find that information in the uploaded notes."

NOTES:

{notes_storage}

QUESTION:

{question}
"""
                }
            ]
        )

        return jsonify({
            "answer": response["message"]["content"]
        })

    except Exception as e:
        print("CHAT ERROR:", e)

        return jsonify({
            "error": "Chat failed",
            "details": str(e)
        }), 500


# =====================================
# START SERVER
# =====================================

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
