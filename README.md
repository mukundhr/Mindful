# MindfulChat

A compassionate AI-powered mental health support chatbot built with React and Flask. MindfulChat provides empathetic conversations, coping exercises, and crisis resources with a focus on Indian mental health services.

## Important Disclaimer

MindfulChat is a supportive companion and NOT a replacement for professional therapy or medical advice. For mental health emergencies, please contact emergency services or crisis helplines immediately.   

## Features

- **AI-Powered Conversations**: Empathetic support using Google's Gemini AI
- **Mood Tracking**: Select and track your emotional state
- **Coping Exercises**: 6 evidence-based techniques including:
  - Box Breathing
  - 5-4-3-2-1 Grounding
  - Progressive Muscle Relaxation
  - Reflective Journaling
  - Mindful Observation
  - Body Scan Meditation
- **Crisis Resources**: Immediate access to Indian mental health helplines
- **Dark Mode**: Comfortable viewing in any lighting condition
- **Accessible Design**: Adjustable text sizes and responsive layout

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS (via CDN)
- Lucide React (icons)

### Backend
- Flask
- Google Generative AI (Gemini)
- Flask-CORS
- Python-dotenv

## Prerequisites

- Node.js (v14 or higher)
- Python 3.8+
- Google Gemini API key (free at https://aistudio.google.com/app/apikey)

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/mukundhr/Mindful.git
cd Mindful
```

### 2. Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Create .env file
# Add your Gemini API key
echo "GEMINI_API_KEY=your-api-key-here" > .env
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install Node dependencies
npm install
```

## Running the Application

### Start the Backend Server

```bash
cd backend
python app.py
```

The backend will run on `http://localhost:5000`

### Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost` (or next available port)



## Crisis Resources (India)

The application includes immediate access to:

- **Emergency**: 112
- **AASRA Suicide Prevention**: 9820466626
- **Vandrevala Foundation**: 1860 2662 345
- **iCall - TISS**: 9152987821
- **Snehi**: 011-65978181
- **Kiran Mental Health**: 1800-599-0019
- **Sumaitri**: 011-23389090
- **Parivarthan**: 076766 02602


## Environment Variables

Create a `.env` file in the `backend` directory:

```
GEMINI_API_KEY=your-gemini-api-key-here
```

Get your free API key at: https://aistudio.google.com/app/apikey
