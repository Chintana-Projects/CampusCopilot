
import React, { useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";

function App() {
  const API = "http://127.0.0.1:5000";
const [flashcards, setFlashcards] = useState("");
const [flashcardsLoading, setFlashcardsLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState("");
  const [answer, setAnswer] = useState("");
  const [question, setQuestion] = useState("");
  
  const [activeTab, setActiveTab] = useState("summary");
  const [uploading, setUploading] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
const [score, setScore] = useState(null);
const [mindMap, setMindMap] = useState("");
const [mindMapLoading, setMindMapLoading] = useState(false);
const [summaryDone, setSummaryDone] = useState(false);

const [quizDone, setQuizDone] = useState(false);

const [chatDone, setChatDone] = useState(false);

const [mindMapDone, setMindMapDone] = useState(false);
  // =========================
  // UPLOAD PDF
  // =========================



  const uploadPDF = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setSummary("");
    setQuiz("");
    setAnswer("");
    setQuestion("");
    setMindMap("");
setSummaryDone(false);
setQuizDone(false);
setChatDone(false);
setMindMapDone(false);
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post(`${API}/upload`, formData);

      const response = await axios.get(`${API}/summary`);

      setSummary(response.data.summary);
      setSummaryDone(true);
      setActiveTab("summary");
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.error ||
          error.response?.data?.details ||
          "Upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  // =========================
  // GENERATE QUIZ
  // =========================
  <div style={{
  textAlign: "center",
  marginTop: "40px",
  marginBottom: "20px",
  position: "relative"
}}>

  {/* BLUR BACKGROUND */}
  <h1 style={{
    fontSize: "80px",
    fontWeight: "900",
    color: "rgba(37, 99, 235, 0.12)",
    filter: "blur(2px)",
    margin: 0
  }}>
    CampusCopilot
  </h1>

  {/* FRONT TEXT */}
  <h1 style={{
    fontSize: "42px",
    fontWeight: "800",
    color: "#2563eb",
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    margin: 0
  }}>
    🎓 CampusCopilot
  </h1>

</div>
  const generateMindMap = async () => {
  setMindMapLoading(true);

  try {
    const response = await axios.get(`${API}/mindmap`);

    setMindMap(response.data.mindmap);
    setMindMapDone(true);

  } catch (error) {
  console.log("FULL ERROR:", error);

  alert(
    error.response?.data?.error ||
    error.message ||
    "Mind Map Generation Failed"
  );
}finally {
    setMindMapLoading(false);
  }
};
  const generateQuiz = async () => {
  setQuizLoading(true);

  try {
    const response = await axios.get(`${API}/quiz`);

    let formattedQuiz = response.data.quiz;
    setQuiz(response.data.quiz);
    setQuiz(formattedQuiz);
setQuizDone(true);

  } catch (error) {
    alert(
      error.response?.data?.error ||
      error.response?.data?.details ||
      "Quiz generation failed"
    );
  } finally {
    setQuizLoading(false);
  }
};
  // =========================
  // CHAT
  // =========================
  const askQuestion = async () => {
    if (!question.trim()) {
      alert("Please enter a question");
      return;
    }

    setChatLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        question: question,
      });

      setAnswer(response.data.answer);
      setChatDone(true);
    } catch (error) {
      alert(
        error.response?.data?.error ||
          error.response?.data?.details ||
          "Chat failed"
      );
    } finally {
      setChatLoading(false);
    }
  };
const totalTasks = 4;

const completedTasks =
  (summaryDone ? 1 : 0) +
  (quizDone ? 1 : 0) +
  (chatDone ? 1 : 0) +
  (mindMapDone ? 1 : 0);

const progress =
  (completedTasks / totalTasks) * 100;
  return (
 <div
  style={{
    minHeight: "100vh",
    background: "#f5f7fb",
    display: "flex",
  }}
>
    {/* ================= TOP FIXED BAR ================= */}
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        background: "#f5f7fb",
        padding: "15px 20px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "15px",
        zIndex: 1000,
        boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
      }}
    >
      {/* Upload PDF */}
      <label
        style={{
          background: "#2563eb",
          color: "white",
          padding: "12px 20px",
          borderRadius: "10px",
          cursor: "pointer",
          fontWeight: "bold",
        }}
      >
        📄 Upload PDF

        <input
          type="file"
          accept=".pdf"
          hidden
          onChange={uploadPDF}
        />
      </label>

      {/* Summary */}
      <button
        onClick={() => setActiveTab("summary")}
        style={{
          background:
            activeTab === "summary"
              ? "#2563eb"
              : "#e5e7eb",
          color:
            activeTab === "summary"
              ? "white"
              : "black",
          border: "none",
          padding: "12px 20px",
          borderRadius: "10px",
          cursor: "pointer",
        }}
      >
        📚 Summary
      </button>
      
      {/* Quiz */}
      <button
        onClick={() => {
          setActiveTab("quiz");

          if (!quiz) {
            generateQuiz();
          }
        }}
        style={{
          background:
            activeTab === "quiz"
              ? "#10b981"
              : "#e5e7eb",
          color:
            activeTab === "quiz"
              ? "white"
              : "black",
          border: "none",
          padding: "12px 20px",
          borderRadius: "10px",
          cursor: "pointer",
        }}
      >
        ❓ Quiz
      </button>
      {/* Chat */}
      <button
        onClick={() => setActiveTab("chat")}
        style={{
          background:
            activeTab === "chat"
              ? "#2563eb"
              : "#e5e7eb",
          color:
            activeTab === "chat"
              ? "white"
              : "black",
          border: "none",
          padding: "12px 20px",
          borderRadius: "10px",
          cursor: "pointer",
        }}
      >
        💬 Chat
      </button>
{/* Mind Map */}
<button
  onClick={() => {
    setActiveTab("mindmap");
    generateMindMap();
  }}
  style={{
    background:
      activeTab === "mindmap" ? "#f59e0b" : "#e5e7eb",
    color:
      activeTab === "mindmap" ? "white" : "black",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    cursor: "pointer",
  }}
>
  🧠 Mind Map
</button>
    </div>

    {/* ================= PAGE CONTENT ================= */}
    <div
  style={{
    flex: 1,
    padding: "20px",
    paddingRight: "320px", // space for sidebar
  }}
>
    
        <div
style={{
  background: "#e5e7eb",
  borderRadius: "20px",
  height: "25px",
  overflow: "hidden",
  marginTop: "20px",
}}
>

<p>
{summaryDone ? "✅" : "⬜"} Summary Generated
</p>

<p>
{quizDone ? "✅" : "⬜"} Quiz Generated
</p>

<p>
{chatDone ? "✅" : "⬜"} Question Asked
</p>

<p>
{mindMapDone ? "✅" : "⬜"} Mind Map Generated
</p>

</div>
{progress >= 50 && (
<h3>🏅 Active Learner</h3>
)}

{progress >= 75 && (
<h3>🥇 Smart Student</h3>
)}

{progress === 100 && (
<h3>🏆 CampusCopilot Master</h3>
)}
<div
  style={{
    textAlign: "center",
    marginTop: "30px",
    marginBottom: "20px",
    position: "relative",
  }}
>
  {/* BLURRED BACKGROUND TEXT */}
  <h1
    style={{
      fontSize: "70px",
      fontWeight: "900",
      color: "rgba(37, 99, 235, 0.15)", // light blur blue
      filter: "blur(1px)",
      margin: 0,
    }}
  >
    CampusCopilot
  </h1>

  {/* MAIN FOREGROUND TEXT */}
  <h1
    style={{
      fontSize: "42px",
      fontWeight: "800",
      color: "#2563eb",
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      margin: 0,
    }}
  >
    🎓 CampusCopilot
  </h1>
</div>
      <p
        style={{
          textAlign: "center",
          color: "#555",
        }}
      >
        Upload Notes → Summary → Quiz → Ask Questions
      </p>

      {/* Loading */}
      {uploading && (
        <h3>📄 Uploading PDF & Generating Summary...</h3>
      )}

      {quizLoading && (
        <h3>🧠 Generating Quiz...</h3>
      )}
      {mindMapLoading && (
  <h3>🧠 Generating Mind Map...</h3>
)}
      {chatLoading && (
        <h3>🤖 Thinking...</h3>
      )}
 {activeTab === "mindmap" && (
  <div
    style={{
      background: "white",
      padding: "20px",
      borderRadius: "15px",
      marginTop: "20px",
    }}
  >
    <h2>🧠 Mind Map</h2>

    {mindMapLoading && (
      <p>⏳ Generating Mind Map...</p>
    )}

    {!mindMapLoading && mindMap && (
      <pre
        style={{
          whiteSpace: "pre-wrap",
          fontSize: "18px",
          lineHeight: "1.8",
          background: "#f8fafc",
          padding: "20px",
          borderRadius: "10px",
        }}
      >
        {mindMap}
      </pre>
    )}
  </div>
)}

      {/* Summary */}
      {activeTab === "summary" && summary && (
        <div
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px",
            marginTop: "20px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          }}
        >
          <h2>📚 Study Summary</h2>

          <ReactMarkdown
  components={{
    h1: ({ children }) => (
      <h1
        style={{
          color: "#2563eb",
          marginBottom: "15px",
        }}
      >
        {children}
      </h1>
    ),

    h2: ({ children }) => (
      <h2
        style={{
          color: "#10b981",
          marginTop: "25px",
          marginBottom: "15px",
          borderBottom: "2px solid #ddd",
          paddingBottom: "5px",
        }}
      >
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3
        style={{
          color: "#111827",
          marginTop: "20px",
          marginBottom: "10px",
        }}
      >
        {children}
      </h3>
    ),

    p: ({ children }) => (
      <p
        style={{
          lineHeight: "1.8",
          marginBottom: "10px",
        }}
      >
        {children}
      </p>
    ),

    li: ({ children }) => (
      <li
        style={{
          marginBottom: "8px",
          lineHeight: "1.8",
        }}
      >
        {children}
      </li>
    ),

    strong: ({ children }) => (
      <strong
        style={{
          color: "#dc2626",
        }}
      >
        {children}
      </strong>
    ),

    hr: () => (
      <hr
        style={{
          margin: "25px 0",
          border: "none",
          borderTop: "1px solid #ddd",
        }}
      />
    ),
  }}
>
  {summary}
</ReactMarkdown>
        </div>
      )}

      {/* Quiz */}
      {activeTab === "quiz" && quiz && (
        <div
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px",
            marginTop: "20px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          }}
        >
         
          <ReactMarkdown
  components={{
    h1: ({ children }) => (
      <h1 style={{ color: "#2563eb" }}>
        {children}
      </h1>
    ),

    h2: ({ children }) => (
      <h2
        style={{
          color: "#10b981",
          marginTop: "30px",
          borderBottom: "2px solid #ddd",
          paddingBottom: "8px",
        }}
      >
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3
        style={{
          color: "#111827",
          marginTop: "25px",
          fontWeight: "bold",
        }}
      >
        {children}
      </h3>
    ),

    ul: ({ children }) => (
      <ul
        style={{
          marginLeft: "20px",
          lineHeight: "2",
        }}
      >
        {children}
      </ul>
    ),

    li: ({ children }) => (
      <li style={{ marginBottom: "8px" }}>
        {children}
      </li>
    ),

    strong: ({ children }) => (
      <strong style={{ color: "#dc2626" }}>
        {children}
      </strong>
    ),

    p: ({ children }) => (
      <p
        style={{
          lineHeight: "1.8",
          marginBottom: "10px",
        }}
      >
        {children}
      </p>
    ),
  }}
>
  {quiz}
</ReactMarkdown>
        </div>
      )}

      {/* Chat */}
      {activeTab === "chat" && (
        <div
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px",
            marginTop: "20px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          }}
        >
          <h2>💬 Ask Questions</h2>

          <textarea
            rows="4"
            value={question}
            onChange={(e) =>
              setQuestion(e.target.value)
            }
            placeholder="Ask anything from your uploaded notes..."
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid #ccc",
            }}
          />

          <br />
          <br />

          <button
            onClick={askQuestion}
            disabled={chatLoading}
            style={{
              background: "#2563eb",
              color: "white",
              border: "none",
              padding: "12px 20px",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            Ask Question
          </button>

          {answer && (
            <div
              style={{
                marginTop: "20px",
                padding: "15px",
                background: "#f9fafb",
                borderRadius: "10px",
              }}
            >
              <h3>Answer</h3>

              <ReactMarkdown>
                {answer}
              </ReactMarkdown>
            </div>
          )}
        </div>
      )}
    </div>
    {/* RIGHT SIDEBAR */}
<div
  style={{
    position: "fixed",
    right: 0,
    top: 0,
    width: "300px",
    height: "100vh",
    background: "white",
    boxShadow: "-2px 0 10px rgba(0,0,0,0.1)",
    padding: "20px",
  }}
>
  
{/* TITLE */}
<h2 style={{ textAlign: "center", marginBottom: "20px" }}>
  📊 Progress
</h2>

{/* VERTICAL PROGRESS BAR WRAPPER */}
<div
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
  }}
>

  {/* BAR OUTER */}
  <div
    style={{
      width: "25px",
      height: "250px",
      background: "#e5e7eb",
      borderRadius: "15px",
      position: "relative",
      overflow: "hidden",
    }}
  >

    {/* FILL */}
    <div
      style={{
        position: "absolute",
        bottom: 0,
        width: "100%",
        height: `${progress}%`,
        background: "#10b981",
        transition: "0.4s ease-in-out",
      }}
    />
  </div>

  {/* PERCENT TEXT */}
  <p style={{ fontWeight: "bold" }}>
    {progress}% Completed
  </p>
</div>



<div style={{ marginTop: "20px" }}>
  <p>{summaryDone ? "✅" : "⬜"} Summary</p>
  <p>{quizDone ? "✅" : "⬜"} Quiz</p>
  <p>{chatDone ? "✅" : "⬜"} Chat</p>
  <p>{mindMapDone ? "✅" : "⬜"} Mind Map</p>
</div>

{progress >= 50 && <h3>🏅 Active Learner</h3>}
{progress >= 75 && <h3>🥇 Smart Student</h3>}
{progress === 100 && <h3>🏆 Master</h3>}
</div>
  </div>
);
}

export default App;