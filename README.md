# ai-document-analyzer
📄 AI Document Analyzer
-------------------
An AI-powered web application that allows users to upload documents, generate concise summaries, and interact with documents using a chatbot interface powered by OpenAI.

Built with React (Vite) on the frontend and FastAPI on the backend.

🚀 Features
------------
📤 Upload documents (PDF, DOCX)
🧠 AI-generated document summaries
💬 Chat with your document (ask questions, get contextual answers)
🗂 Open previously uploaded documents
📱 Mobile-friendly UI
🔐 Secure API key handling (no keys exposed on frontend)

🛠 Tech Stack
-------------
Frontend :
    React (Vite)
    Context API (user state)
    Axios
    Tailwind CSS
    React Toastify

Backend :
    FastAPI
    OpenAI API
    Python
    CORS Middleware
    Uvicorn

📁 Project Structure
----------------
doc-analyzer/
├── api/                     # FastAPI backend
│   ├── main.py
│   └── .env
│
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── context/
│   │   └── api
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md

🧪 Running Locally
1️⃣ Clone the repository
git clone https://github.com/nadigerdivya/doc-analyzer.git
cd doc-analyzer

2️⃣ Start Backend (FastAPI)
cd api
python -m venv venv
source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload


Backend runs at:
http://127.0.0.1:8000

3️⃣ Start Frontend (React)
cd frontend
cd doc-analyzer
npm install
npm run dev


Frontend runs at:
http://localhost:5173

Login with user1@gmail.com for existing user functionality. Use any valid email address for new user functionality.

