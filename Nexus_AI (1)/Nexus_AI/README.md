# 🚀 Nexus AI — Intelligent Career Advisor Chatbot

A modern, full-stack AI-powered career advisor built with **Python Flask** and **Google Gemini AI**.

---

## ✨ Features

- 🤖 **AI Chatbot** powered by Google Gemini 1.5 Flash
- 🗺️ **Career Roadmaps** — Step-by-step career path guidance
- 🎯 **Skill Recommendations** — Personalized skill suggestions
- 📚 **Learning Plans** — Course & certification recommendations
- 💾 **Chat History** — Persistent conversations via SQLite
- 📊 **Dashboard** — Stats and career topic explorer
- 🌙 **Dark Modern UI** — ChatGPT-inspired interface

---

## 🛠️ Tech Stack

| Layer       | Technology                    |
|-------------|-------------------------------|
| Backend     | Python Flask + Blueprints     |
| AI Engine   | Google Gemini 1.5 Flash       |
| Database    | SQLite + SQLAlchemy ORM       |
| Frontend    | HTML5, CSS3, JavaScript (ES6) |
| UI Library  | Bootstrap 5                   |
| Fonts       | Syne + DM Sans (Google Fonts) |

---

## 📁 Project Structure

```
Nexus_AI/
├── app/
│   ├── __init__.py          # App factory
│   ├── routes/
│   │   ├── main.py          # Landing page routes
│   │   ├── chat.py          # Chat API & page routes
│   │   └── dashboard.py     # Dashboard routes
│   ├── services/
│   │   └── gemini_service.py  # Gemini AI integration
│   ├── models/
│   │   └── chat.py          # SQLAlchemy models
│   ├── templates/
│   │   ├── base.html        # Base template
│   │   ├── index.html       # Landing page
│   │   ├── chat.html        # Chat interface
│   │   └── dashboard.html   # Dashboard
│   └── static/
│       ├── css/style.css    # All styles
│       └── js/chat.js       # Chat logic
├── requirements.txt
├── run.py
├── .env
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone & Navigate
```bash
cd Nexus_AI
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment
Edit the `.env` file and add your Gemini API key:
```env
GEMINI_API_KEY=your_actual_api_key_here
FLASK_SECRET_KEY=your_secret_key_here
FLASK_DEBUG=True
```

> 🔑 Get your free Gemini API key at: https://aistudio.google.com/app/apikey

### 4. Run the Application
```bash
python run.py
```

### 5. Open in Browser
```
http://localhost:5000
```

---

## 🔑 Getting Your Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key and paste it into your `.env` file

---

## 💬 Suggested Prompts

- "Suggest skills for Data Analyst"
- "Career roadmap for AI Engineer"
- "Best certifications for Python developer"
- "How to become a Full Stack Developer"
- "Top cloud computing careers in 2024"
- "Cybersecurity career path guide"

---

## 📄 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Landing page |
| GET | `/chat/` | Chat interface |
| POST | `/chat/api/send` | Send message to AI |
| GET | `/chat/api/sessions` | List all sessions |
| GET | `/chat/api/session/<id>` | Get session messages |
| DELETE | `/chat/api/session/<id>` | Delete a session |
| GET | `/dashboard/` | Dashboard page |
| GET | `/dashboard/api/stats` | Get usage statistics |

---

## ⚠️ Error Handling

Nexus AI handles:
- ❌ Missing or invalid Gemini API key
- ❌ Empty messages
- ❌ API quota exceeded
- ❌ Network failures
- ❌ Database errors

All errors show clean UI messages without crashing.

---

## 🎨 UI Highlights

- Dark theme with purple/cyan accent palette
- Smooth animations and transitions
- Typing indicator when AI is responding
- Auto-resizing message input
- Mobile-responsive sidebar
- Markdown rendering in AI responses

---

Built with ❤️ using Flask & Google Gemini AI
