import os
from flask import Flask, request, jsonify, render_template
import fitz
import ollama
import traceback
import json,re,random

app = Flask(
    __name__,
    template_folder="templates",
    static_folder="static"
)

app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

# Store extracted notes
notes_storage = ""
uploaded_filename = ""


# =====================================
# HOME
# =====================================
@app.route("/")
def home():
    return render_template("index.html")


# =====================================
# PDF UPLOAD
# =====================================
@app.route("/upload", methods=["POST"])
def upload():
    global notes_storage, uploaded_filename

    try:
        file = request.files.get("file")

        if file is None:
            return jsonify({"error": "No PDF selected"}), 400

        uploaded_filename = file.filename

        os.makedirs("uploads", exist_ok=True)

        filepath = os.path.join("uploads", uploaded_filename)
        file.save(filepath)

        pdf = fitz.open(filepath)

        text = ""
        for page in pdf:
            text += page.get_text()

        pdf.close()

        if text.strip() == "":
            return jsonify({"error": "No readable text found in PDF"}), 400

        # IMPROVED CLEANING (important)
        text = " ".join(text.split())
        notes_storage = text[:12000]   # increased context size

        return jsonify({
            "message": "PDF uploaded successfully",
            "filename": uploaded_filename,
            "characters": len(notes_storage)
        })

    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "error": "Upload failed",
            "details": str(e)
        }), 500

# =====================================
# SUMMARY (STRICT PDF ONLY)
# =====================================
@app.route("/summary", methods=["GET"])
def summary():
    global notes_storage

    if not notes_storage:
        return jsonify({"error": "Please upload a PDF first"}), 400

    try:
        response = ollama.chat(
            model="llama3.2",
            messages=[{
                "role": "user",
                "content": f"""
You are STRICT PDF-based AI.

RULES (VERY IMPORTANT):
- Use ONLY the provided notes
- DO NOT use general knowledge
- DO NOT invent facts
- If not in notes, skip it
- Return ONLY HTML

NOTES:
{notes_storage}

FORMAT:

<h3>📖 Overview</h3>
<p>Write ONLY from notes.</p>

<h3>🎯 Key Concepts</h3>
<ul>
<li>Only real concepts from notes</li>
</ul>

<h3>📚 Important Definitions</h3>
<p><b>Definition:</b> From notes only</p>

<h3>✅ Advantages</h3>
<ul><li>From notes only</li></ul>

<h3>⚠️ Disadvantages</h3>
<ul><li>From notes only</li></ul>

<h3>📝 Exam Tips</h3>
<ul><li>From notes only</li></ul>
"""
            }]
        )

        return jsonify({"summary": response["message"]["content"]})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =====================================
# QUIZ (STRICT PDF ONLY + FIXED STRUCTURE)
# =====================================
@app.route("/quiz", methods=["GET"])
def quiz():
    global notes_storage
    if not notes_storage or len(notes_storage.strip()) < 50:
        return jsonify({"error": "Upload a valid PDF with text first"}), 400

    try:
        response = ollama.chat(
            model="llama3.2",
            format="json",
            messages=[{
                "role": "system",
                "content": "You are a strict exam setter. You ONLY use the provided NOTES. You never use outside knowledge. If NOTES don't contain enough facts, return {\"error\":\"NOT_ENOUGH_DATA\"}."
            },{
                "role": "user",
                "content": f"""
TASK: Create ONE MCQ from NOTES using this 3-step method:

STEP 1: Pick one sentence from NOTES that defines a concept. Copy it as "evidence".
STEP 2: The concept name = correct answer.
STEP 3: Pick 3 OTHER concept names that also appear in NOTES as distractors.

RULES:
- All 4 options must be exact phrases that exist in NOTES
- Question = "According to the notes, [evidence sentence rewritten as question]?"
- Do NOT add knowledge not in NOTES
- If you cannot find 4 distinct concepts in NOTES, return {{"error":"NOT_ENOUGH_DATA"}}

OUTPUT JSON ONLY:
{{
  "evidence": "exact sentence from notes",
  "question": "According to the notes, which principle states that...?",
  "correct_answer": "exact phrase from notes",
  "distractors": ["exact phrase 1 from notes", "exact phrase 2 from notes", "exact phrase 3 from notes"]
}}

NOTES:
{notes_storage[:8000]}
"""
            }]
        )

        raw = response["message"]["content"]
        data = json.loads(raw)

        if "error" in data:
            return jsonify({"error": "PDF has too little content for quiz"}), 400

        # Build + validate
        correct = data["correct_answer"].strip()
        distractors = [d.strip() for d in data["distractors"]]
        options = distractors + [correct]

        # Safety checks
        if len(set(options))!= 4:
            return jsonify({"error": "Model generated duplicate options", "data": data}), 500

        # Ensure all options actually appear in notes
        for opt in options:
            if opt.lower() not in notes_storage.lower():
                return jsonify({"error": f"Option not in notes: {opt}", "data": data}), 500

        random.shuffle(options)
        answer_index = options.index(correct)

        return jsonify({
            "question": data["question"],
            "options": options,
            "answer": answer_index,
            "evidence": data.get("evidence", "") # optional: remove in prod
        })

    except json.JSONDecodeError:
        return jsonify({"error": "Model returned invalid JSON", "raw": raw}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
# =====================================
# MINDMAP (STRICT PDF ONLY)
# =====================================
@app.route("/mindmap", methods=["GET"])
def mindmap():
    global notes_storage

    if not notes_storage:
        return jsonify({"error": "Upload PDF first"}), 400

    try:
        response = ollama.chat(
            model="llama3.2:1b",  # faster model
            options={"num_predict": 400, "temperature": 0},
            messages=[{
                "role": "user",
                "content": f"""
Extract 3 main themes from NOTES. For each theme, list 3-6 key points max.

HARD RULES:
1. EXACTLY 2 levels only. Main theme = level 1. Points = level 2. NO level 3.
2. Each point must be <8 words. No sentences.
3. Use ONLY these chars: ├── └── │   
4. If NOTES mentions "Divide and Conquer", "Be Agile", etc, make them level 2 points, NOT level 3.

FORMAT:
├── Theme 1
│   ├── Point One
│   ├── Point Two
│   └── Point Three
└── Theme 2
    ├── Point One
    └── Point Two

NOTES:
{notes_storage[:3000]}
"""
            }]
        )

        tree = response["message"]["content"].strip()
        
        # Nuke any 3rd level the model creates anyway
        lines = []
        for line in tree.split('\n'):
            # Count depth by leading chars. Max allowed: "│   └──"
            if line.count('│') <= 1 and '    │' not in line:
                lines.append(line)
        
        return jsonify({"mindmap": '\n'.join(lines)})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# =====================================
# RUN SERVER
# =====================================
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)