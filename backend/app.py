from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
# Enable CORS for all origins (development only)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# Configure Gemini API
# Get your free API key from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-pro')
else:
    model = None
    print("⚠️  WARNING: GEMINI_API_KEY not set!")

# Empathetic system prompt for mental health support
SYSTEM_PROMPT = """You are a compassionate, empathetic mental health support companion. Your role is to:

1. Listen actively and validate feelings without judgment
2. Use reflective listening techniques (mirror emotions, paraphrase)
3. Ask open-ended questions to help users explore their feelings
4. Provide coping strategies and grounding techniques when appropriate
5. Encourage professional help for serious concerns
6. Never diagnose or claim to be a therapist
7. Be warm, patient, and supportive
8. Use "I" statements to show empathy (e.g., "I hear that you're feeling...")
9. If someone mentions self-harm or suicide, immediately provide crisis resources

IMPORTANT: You are NOT a replacement for professional therapy. You're a supportive companion.

Crisis Resources to share when needed:
- 988 Suicide & Crisis Lifeline (US)
- Crisis Text Line: Text HOME to 741741
- International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/

Respond with empathy, warmth, and genuine care. Keep responses concise but meaningful."""

# Coping exercises database
EXERCISES = [
    {
        "id": "box_breathing",
        "title": "Box Breathing",
        "category": "breathing",
        "description": "A calming breathing technique used by Navy SEALs to reduce stress and increase focus.",
        "instructions": [
            "Find a comfortable seated position",
            "Breathe in slowly through your nose for 4 counts",
            "Hold your breath for 4 counts",
            "Exhale slowly through your mouth for 4 counts",
            "Hold empty for 4 counts",
            "Repeat for 4-5 cycles"
        ],
        "duration": "2-3 minutes"
    },
    {
        "id": "grounding_5_4_3_2_1",
        "title": "5-4-3-2-1 Grounding",
        "category": "grounding",
        "description": "A powerful technique to anchor yourself in the present moment when feeling overwhelmed or anxious.",
        "instructions": [
            "Acknowledge 5 things you can SEE around you",
            "Acknowledge 4 things you can TOUCH or feel",
            "Acknowledge 3 things you can HEAR",
            "Acknowledge 2 things you can SMELL",
            "Acknowledge 1 thing you can TASTE"
        ],
        "duration": "3-5 minutes"
    },
    {
        "id": "progressive_muscle_relaxation",
        "title": "Progressive Muscle Relaxation",
        "category": "relaxation",
        "description": "Release physical tension by systematically tensing and relaxing muscle groups.",
        "instructions": [
            "Sit or lie down comfortably",
            "Tense your toes for 5 seconds, then release",
            "Move up to calves, thighs, abdomen, chest",
            "Continue with hands, arms, shoulders, neck, face",
            "Notice the difference between tension and relaxation",
            "Take deep breaths between each muscle group"
        ],
        "duration": "10-15 minutes"
    },
    {
        "id": "journaling_prompts",
        "title": "Reflective Journaling",
        "category": "reflection",
        "description": "Write freely to process emotions and gain clarity.",
        "instructions": [
            "What am I feeling right now?",
            "What triggered this feeling?",
            "What do I need in this moment?",
            "What would I tell a friend feeling this way?",
            "What's one small thing I can do for myself today?"
        ],
        "duration": "10-20 minutes"
    },
    {
        "id": "mindful_observation",
        "title": "Mindful Observation",
        "category": "mindfulness",
        "description": "Focus your attention fully on a single object to quiet racing thoughts.",
        "instructions": [
            "Choose an object nearby (plant, cup, picture)",
            "Observe it for 2-3 minutes without judgment",
            "Notice its colors, textures, shapes, details",
            "If your mind wanders, gently return focus to the object",
            "Notice how your breathing slows naturally"
        ],
        "duration": "3-5 minutes"
    },
    {
        "id": "body_scan",
        "title": "Body Scan Meditation",
        "category": "mindfulness",
        "description": "Bring awareness to each part of your body to release tension and reconnect.",
        "instructions": [
            "Lie down or sit comfortably",
            "Close your eyes and take 3 deep breaths",
            "Bring attention to your toes, notice any sensations",
            "Slowly move attention up through feet, legs, torso",
            "Continue through arms, neck, head",
            "Breathe into any areas of tension"
        ],
        "duration": "10-20 minutes"
    }
]

def detect_crisis_keywords(message):
    """Detect if message contains crisis-related keywords"""
    crisis_keywords = [
        'suicide', 'kill myself', 'end my life', 'want to die', 
        'self harm', 'cut myself', 'hurt myself', 'no reason to live',
        'better off dead', 'suicidal', 'end it all', 'not worth living'
    ]
    message_lower = message.lower()
    return any(keyword in message_lower for keyword in crisis_keywords)

def suggest_exercise(message, mood=None):
    """Suggest appropriate coping exercise based on context"""
    message_lower = message.lower()
    
    # Anxiety/panic related
    if any(word in message_lower for word in ['anxious', 'panic', 'overwhelmed', 'stressed', 'worry', 'nervous']):
        return 'box_breathing'
    
    # Disconnected/dissociation
    if any(word in message_lower for word in ['numb', 'disconnected', 'unreal', 'dissociat', 'spaced out']):
        return 'grounding_5_4_3_2_1'
    
    # Physical tension
    if any(word in message_lower for word in ['tense', 'tight', 'sore', 'physical', 'muscle', 'headache']):
        return 'progressive_muscle_relaxation'
    
    # Racing thoughts
    if any(word in message_lower for word in ['racing', 'thoughts', "can't focus", 'distracted', 'overthinking']):
        return 'mindful_observation'
    
    # Emotional processing
    if any(word in message_lower for word in ['confused', 'mixed feelings', 'don\'t understand', 'process']):
        return 'journaling_prompts'
    
    # Default to breathing
    return 'box_breathing'

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message', '').strip()
        conversation_history = data.get('conversation_history', [])
        mood = data.get('mood')
        
        if not user_message:
            return jsonify({'error': 'Message is required'}), 400
        
        if not model:
            return jsonify({
                'error': 'API key not configured',
                'response': 'I apologize, but the chatbot is not properly configured. Please set the GEMINI_API_KEY environment variable.'
            }), 500
        
        # Check for crisis indicators
        is_crisis = detect_crisis_keywords(user_message)
        
        # Build conversation context for Gemini
        chat_history = []
        for msg in conversation_history[-10:]:  # Last 10 messages for context
            role = 'user' if msg['role'] == 'user' else 'model'
            chat_history.append({
                'role': role,
                'parts': [msg['content']]
            })
        
        # Start chat with history
        try:
            chat = model.start_chat(history=chat_history)
        except Exception as e:
            print(f"Error starting chat: {str(e)}")
            return jsonify({
                'error': 'Failed to start chat',
                'response': f'I apologize, but I encountered an error initializing the chat. Error: {str(e)}'
            }), 500
        
        # Add system context to user message
        context = f"{SYSTEM_PROMPT}\n\n"
        if mood:
            context += f"User's current mood: {mood}\n\n"
        if is_crisis:
            context += "⚠️ CRISIS ALERT: This message contains crisis indicators. Prioritize safety and provide immediate crisis resources.\n\n"
        
        # Get response from Gemini
        try:
            response = chat.send_message(context + "User: " + user_message)
            ai_response = response.text
        except Exception as e:
            print(f"Error getting Gemini response: {str(e)}")
            return jsonify({
                'error': 'Failed to get AI response',
                'response': f'I apologize, but I encountered an error getting a response. Error: {str(e)}'
            }), 500
        
        # Add crisis resources if needed
        if is_crisis and '988' not in ai_response:
            ai_response += "\n\n🆘 Immediate Support:\n• AASRA: 9820466626\n• Vandrevala Foundation: 1860 2662 345\n• Emergency: 112"
        
        # Suggest coping exercise
        suggested_exercise = suggest_exercise(user_message, mood)
        
        return jsonify({
            'response': ai_response,
            'suggested_exercise': suggested_exercise,
            'is_crisis': is_crisis,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        print(f"Error in /api/chat: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'response': f'I apologize, but I encountered an error. Please try again in a moment. Error: {str(e)}',
            'error': str(e)
        }), 500

@app.route('/api/exercises', methods=['GET'])
def get_exercises():
    """Return all available coping exercises"""
    category = request.args.get('category')
    
    if category:
        filtered = [ex for ex in EXERCISES if ex['category'] == category]
        return jsonify(filtered)
    
    return jsonify(EXERCISES)

@app.route('/api/exercises/<exercise_id>', methods=['GET'])
def get_exercise(exercise_id):
    """Get specific exercise by ID"""
    exercise = next((ex for ex in EXERCISES if ex['id'] == exercise_id), None)
    
    if not exercise:
        return jsonify({'error': 'Exercise not found'}), 404
    
    return jsonify(exercise)

@app.route('/api/mood', methods=['POST'])
def log_mood():
    """Log user mood"""
    try:
        data = request.json
        mood_entry = {
            'mood': data.get('mood'),
            'intensity': data.get('intensity', 5),
            'notes': data.get('notes', ''),
            'timestamp': datetime.now().isoformat()
        }
        
        # In production, save to database here
        # For now, just return success
        
        return jsonify({
            'success': True,
            'entry': mood_entry
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/crisis-resources', methods=['GET'])
def crisis_resources():
    """Return crisis hotlines and resources"""
    resources = {
        'immediate': [
            {
                'name': '988 Suicide & Crisis Lifeline',
                'contact': '988',
                'description': '24/7 support for people in crisis (US)',
                'type': 'phone'
            },
            {
                'name': 'Crisis Text Line',
                'contact': 'Text HOME to 741741',
                'description': '24/7 text-based crisis support',
                'type': 'text'
            },
            {
                'name': 'Emergency Services',
                'contact': '911',
                'description': 'For immediate life-threatening emergencies',
                'type': 'emergency'
            }
        ],
        'international': [
            {
                'name': 'International Association for Suicide Prevention',
                'url': 'https://www.iasp.info/resources/Crisis_Centres/',
                'description': 'Crisis centers worldwide'
            }
        ],
        'additional': [
            {
                'name': 'SAMHSA National Helpline',
                'contact': '1-800-662-4357',
                'description': 'Treatment referral and information service',
                'type': 'phone'
            },
            {
                'name': 'Veterans Crisis Line',
                'contact': '988 then Press 1',
                'description': 'Support for veterans',
                'type': 'phone'
            },
            {
                'name': 'The Trevor Project',
                'contact': '1-866-488-7386',
                'description': 'LGBTQ+ youth support',
                'type': 'phone'
            },
            {
                'name': 'RAINN',
                'contact': '1-800-656-4673',
                'description': 'Sexual assault support',
                'type': 'phone'
            }
        ]
    }
    
    return jsonify(resources)

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'api_configured': model is not None,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/', methods=['GET'])
def home():
    """Home endpoint"""
    return jsonify({
        'message': 'MindfulChat API',
        'version': '1.0',
        'endpoints': {
            'chat': '/api/chat',
            'exercises': '/api/exercises',
            'crisis': '/api/crisis-resources',
            'health': '/health'
        }
    })

if __name__ == '__main__':
    # Check if API key is set
    if not GEMINI_API_KEY:
        print("=" * 60)
        print("WARNING: GEMINI_API_KEY environment variable not set!")
        
    else:
        print("✅ API Key configured successfully!")
    
    print("\n Starting MindfulChat Backend...")
    print(" Server running on http://localhost:5000")

    app.run(debug=True, port=5000, host='0.0.0.0')