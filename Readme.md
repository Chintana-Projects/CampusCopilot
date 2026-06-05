# 📚 CampusCopilot – AI-Powered Learning Assistant

## 🚀 Overview

CampusCopilot is an AI-powered study assistant that transforms educational PDFs into interactive learning resources. Students can upload study materials and instantly generate summaries, quizzes, flashcards, mind maps, and ask questions through an AI chat assistant.

The goal is to reduce study time, improve revision efficiency, and enhance learning outcomes using Artificial Intelligence.

---

## 🎯 Problem Statement

Students often spend hours reading lengthy PDFs, creating notes, and preparing for exams. Traditional study methods are time-consuming and can lead to information overload.

CampusCopilot addresses this challenge by automatically converting study materials into easy-to-understand learning resources.

---

## 💡 Solution

CampusCopilot allows users to:

* Upload PDF notes
* Generate AI-powered summaries
* Create quizzes for self-assessment
* Visualize concepts through mind maps

---

## ✨ Features

### 📄 PDF Upload & Text Extraction

Extracts text from uploaded PDFs using PyMuPDF.

### 📝 AI Summary Generator

Creates concise and structured study summaries.

### 🧠 Quiz Generator

Generates MCQs and short-answer questions automatically.


### 🌳 Mind Map Generator

Converts notes into structured text-based mind maps.

---

## 🏗 System Architecture

User
↓
React Frontend
↓
Flask Backend
↓
PDF Processing (PyMuPDF)
↓
Llama 3.2 via Ollama
↓
Summary | Quiz | Flashcards | Mind Map | Chat

---

## 🛠 Tech Stack

### Frontend

* React.js
* Axios
* React Markdown

### Backend

* Flask
* Flask-CORS

### AI

* Ollama
* Llama 3.2

### PDF Processing

* PyMuPDF (fitz)

---

## 📂 Project Structure

CampusCopilot/
│
├── frontend/
│ ├── src/
│ ├── public/
│ └── package.json
│
├── backend/
│ ├── app.py
│ └── requirements.txt
│
├── screenshots/
│
└── README.md

---

## ⚙ Installation

### Backend Setup

```bash
pip install -r requirements.txt
python app.py
```

### Frontend Setup

```bash
npm install
npm start
```

### Run Ollama

```bash
ollama run llama3.2
```


---

## 🎯 Impact

* Faster Revision
* Better Concept Understanding
* Improved Knowledge Retention
* Personalized Learning Experience
* Reduced Study Time

---

## 🚀 Future Scope

* Voice-Based Learning Assistant
* Adaptive Learning Paths
* Study Planner
* Performance Analytics Dashboard
* Multi-Language Support
* Collaborative Learning

---

## 📜 

This project was developed for a Hackathon 
