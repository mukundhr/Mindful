import React, { useState, useRef, useEffect } from 'react';
import { Send, Heart, Wind, Hand, Eye, Book, Activity, User, Menu, X, Phone, AlertCircle, Sparkles, Moon, Sun } from 'lucide-react';

export default function MentalHealthChatbot() {
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showExercises, setShowExercises] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [currentMood, setCurrentMood] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState('medium');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const API_BASE_URL = 'http://localhost:5000';

  const exercises = [
    {
      id: 'box_breathing',
      title: 'Box Breathing',
      category: 'Breathing',
      icon: Wind,
      duration: '2-3 minutes',
      description: 'A calming breathing technique used by Navy SEALs to reduce stress and increase focus.',
      instructions: [
        'Find a comfortable seated position',
        'Breathe in slowly through your nose for 4 counts',
        'Hold your breath for 4 counts',
        'Exhale slowly through your mouth for 4 counts',
        'Hold empty for 4 counts',
        'Repeat for 4-5 cycles'
      ]
    },
    {
      id: 'grounding_5_4_3_2_1',
      title: '5-4-3-2-1 Grounding',
      category: 'Grounding',
      icon: Hand,
      duration: '3-5 minutes',
      description: 'A powerful technique to anchor yourself in the present moment when feeling overwhelmed.',
      instructions: [
        'Acknowledge 5 things you can SEE around you',
        'Acknowledge 4 things you can TOUCH or feel',
        'Acknowledge 3 things you can HEAR',
        'Acknowledge 2 things you can SMELL',
        'Acknowledge 1 thing you can TASTE'
      ]
    },
    {
      id: 'progressive_muscle_relaxation',
      title: 'Progressive Muscle Relaxation',
      category: 'Relaxation',
      icon: Activity,
      duration: '10-15 minutes',
      description: 'Release physical tension by systematically tensing and relaxing muscle groups.',
      instructions: [
        'Sit or lie down comfortably',
        'Tense your toes for 5 seconds, then release',
        'Move up to calves, thighs, abdomen, chest',
        'Continue with hands, arms, shoulders, neck, face',
        'Notice the difference between tension and relaxation',
        'Take deep breaths between each muscle group'
      ]
    },
    {
      id: 'journaling_prompts',
      title: 'Reflective Journaling',
      category: 'Reflection',
      icon: Book,
      duration: '10-20 minutes',
      description: 'Write freely to process emotions and gain clarity.',
      instructions: [
        'What am I feeling right now?',
        'What triggered this feeling?',
        'What do I need in this moment?',
        "What would I tell a friend feeling this way?",
        "What's one small thing I can do for myself today?"
      ]
    },
    {
      id: 'mindful_observation',
      title: 'Mindful Observation',
      category: 'Mindfulness',
      icon: Eye,
      duration: '3-5 minutes',
      description: 'Focus your attention fully on a single object to quiet racing thoughts.',
      instructions: [
        'Choose an object nearby (plant, cup, picture)',
        'Observe it for 2-3 minutes without judgment',
        'Notice its colors, textures, shapes, details',
        'If your mind wanders, gently return focus to the object',
        'Notice how your breathing slows naturally'
      ]
    },
    {
      id: 'body_scan',
      title: 'Body Scan Meditation',
      category: 'Mindfulness',
      icon: User,
      duration: '10-20 minutes',
      description: 'Bring awareness to each part of your body to release tension and reconnect.',
      instructions: [
        'Lie down or sit comfortably',
        'Close your eyes and take 3 deep breaths',
        'Bring attention to your toes, notice any sensations',
        'Slowly move attention up through feet, legs, torso',
        'Continue through arms, neck, head',
        'Breathe into any areas of tension'
      ]
    }
  ];

  const moods = [
    { value: 1, label: 'Very Sad', emoji: '😢' },
    { value: 2, label: 'Sad', emoji: '😟' },
    { value: 3, label: 'Neutral', emoji: '😐' },
    { value: 4, label: 'Happy', emoji: '🙂' },
    { value: 5, label: 'Very Happy', emoji: '😊' }
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!showDisclaimer && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: "Hello, I'm here to listen and support you. This is a safe space to share what's on your mind. How are you feeling today?",
        timestamp: new Date().toISOString()
      }]);
    }
  }, [showDisclaimer]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          conversation_history: messages,
          mood: currentMood
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const assistantMessage = {
        role: 'assistant',
        content: data.response,
        timestamp: data.timestamp,
        suggestedExercise: data.suggested_exercise,
        isCrisis: data.is_crisis
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.is_crisis) {
        setShowCrisis(true);
      }
    } catch (error) {
      console.error('Detailed Error:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `I apologize, but I encountered an error connecting to the server. Please make sure the backend is running on http://localhost:5000 and try again.\n\nError: ${error.message}`,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const clearHistory = () => {
    setMessages([{
      role: 'assistant',
      content: "Hello, I'm here to listen and support you. This is a safe space to share what's on your mind. How are you feeling today?",
      timestamp: new Date().toISOString()
    }]);
    setShowSettings(false);
  };

  if (showDisclaimer) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'}`}>
        <div className={`max-w-2xl w-full ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl p-8 md:p-12`}>
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h1 className={`text-3xl md:text-4xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>Welcome to MindfulChat</h1>
            <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Your compassionate support companion</p>
          </div>

          <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-blue-50'} rounded-2xl p-6 mb-6`}>
            <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4 flex items-center`}>
              <AlertCircle className="w-6 h-6 mr-2 text-blue-600" />
              Important Information
            </h2>
            <ul className={`space-y-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>This is a supportive companion, NOT professional therapy</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>For emergencies, call 112 or contact local emergency services</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Your conversations are private and not stored permanently</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>We encourage seeking professional help for ongoing concerns</span>
              </li>
            </ul>
          </div>

          <div className={`${isDarkMode ? 'bg-red-900/30 border-red-800' : 'bg-red-50 border-red-200'} border rounded-2xl p-4 mb-6`}>
            <p className={`font-semibold ${isDarkMode ? 'text-red-300' : 'text-red-800'} mb-2`}>Crisis Support:</p>
            <p className={`text-sm ${isDarkMode ? 'text-red-200' : 'text-red-700'}`}>
              • AASRA Suicide Prevention: 9820466626<br />
              • Vandrevala Foundation: 1860 2662 345
            </p>
          </div>

          <button
            onClick={() => setShowDisclaimer(false)}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-full font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
          >
            I Understand - Continue
          </button>

          <button
            onClick={() => setShowCrisis(true)}
            className={`w-full mt-3 ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} py-2 text-sm transition-colors`}
          >
            View All Crisis Resources
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'}`}>
      {/* Header */}
      <header className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'} border-b sticky top-0 z-40 shadow-sm`}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>MindfulChat</h1>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowExercises(true)}
              className={`${isDarkMode ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-500 hover:bg-purple-600'} text-white px-4 py-2 rounded-full text-sm font-semibold transition-colors flex items-center space-x-1 shadow-md`}
            >
              <Activity className="w-4 h-4" />
              <span className="hidden sm:inline">Coping Exercises</span>
            </button>
            <button
              onClick={() => setShowCrisis(true)}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full text-sm font-semibold transition-colors flex items-center space-x-1 shadow-md"
            >
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">Crisis Help</span>
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className={`p-2 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-full transition-colors`}
            >
              <Menu className={`w-6 h-6 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-32">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index}>
              <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                )}
                
                <div className={`max-w-[80%] ${message.role === 'user' ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white' : isDarkMode ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'} rounded-3xl px-5 py-3 shadow-md ${fontSize === 'small' ? 'text-sm' : fontSize === 'large' ? 'text-lg' : 'text-base'}`}>
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <p className={`text-xs mt-2 ${message.role === 'user' ? 'text-blue-100' : isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>

              {message.suggestedExercise && (
                <div className={`ml-11 mt-2 max-w-[70%] ${isDarkMode ? 'bg-amber-900/30 border-amber-800' : 'bg-amber-50 border-amber-200'} border rounded-2xl p-4 cursor-pointer hover:shadow-md transition-shadow`}
                  onClick={() => {
                    const exercise = exercises.find(e => e.id === message.suggestedExercise);
                    if (exercise) setSelectedExercise(exercise);
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <Sparkles className={`w-5 h-5 ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`} />
                    <span className={`font-semibold ${isDarkMode ? 'text-amber-300' : 'text-amber-900'}`}>
                      Try: {exercises.find(e => e.id === message.suggestedExercise)?.title}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 ${isDarkMode ? 'text-amber-200' : 'text-amber-700'}`}>Tap to view exercise</p>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start animate-fade-in">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl px-5 py-3 shadow-md`}>
                <div className="flex space-x-2">
                  <div className={`w-2 h-2 ${isDarkMode ? 'bg-gray-600' : 'bg-gray-400'} rounded-full animate-bounce`}></div>
                  <div className={`w-2 h-2 ${isDarkMode ? 'bg-gray-600' : 'bg-gray-400'} rounded-full animate-bounce`} style={{ animationDelay: '0.2s' }}></div>
                  <div className={`w-2 h-2 ${isDarkMode ? 'bg-gray-600' : 'bg-gray-400'} rounded-full animate-bounce`} style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <div className={`fixed bottom-0 left-0 right-0 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'} border-t shadow-2xl`}>
        <div className="max-w-4xl mx-auto px-4 py-4">
          {/* Mood Selector */}
          <div className="mb-3">
            <p className={`text-base font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>How are you feeling?</p>
            <div className="flex space-x-2">
              {moods.map(mood => (
                <button
                  key={mood.value}
                  onClick={() => {
                    setCurrentMood(mood.label.toLowerCase());
                    setInput(`I'm feeling ${mood.label.toLowerCase()}`);
                    inputRef.current?.focus();
                  }}
                  className={`flex-1 py-2 rounded-xl transition-all ${
                    currentMood === mood.label.toLowerCase()
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg scale-105'
                      : isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                  title={mood.label}
                >
                  <span className="text-2xl">{mood.emoji}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="flex space-x-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Share what's on your mind..."
              className={`flex-1 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500'} rounded-2xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${fontSize === 'small' ? 'text-sm' : fontSize === 'large' ? 'text-lg' : 'text-base'}`}
              rows="1"
              style={{ maxHeight: '120px' }}
            />
            
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className={`p-3 rounded-full transition-all flex-shrink-0 ${
                input.trim() && !isLoading
                  ? 'bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:scale-105'
                  : isDarkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-100 text-gray-400'
              }`}
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Exercises Panel */}
      {showExercises && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-slide-up`}>
            <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-blue-500 to-purple-600'} px-6 py-4 flex items-center justify-between`}>
              <h2 className="text-2xl font-bold text-white">Coping Exercises</h2>
              <button onClick={() => setShowExercises(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 80px)' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {exercises.map(exercise => {
                  const Icon = exercise.icon;
                  return (
                    <div
                      key={exercise.id}
                      onClick={() => setSelectedExercise(exercise)}
                      className={`${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gradient-to-br from-gray-50 to-gray-100 hover:shadow-xl'} rounded-2xl p-5 cursor-pointer transition-all border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} hover:scale-105`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className={`font-semibold text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{exercise.title}</h3>
                          <span className={`inline-block px-2 py-1 ${isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-blue-100 text-blue-700'} text-xs rounded-full mt-1`}>
                            {exercise.category}
                          </span>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mt-2`}>{exercise.description}</p>
                          <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'} mt-2`}>{exercise.duration}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exercise Detail */}
      {selectedExercise && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl`}>
            <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-blue-500 to-purple-600'} px-6 py-4 flex items-center justify-between`}>
              <h2 className="text-2xl font-bold text-white">{selectedExercise.title}</h2>
              <button onClick={() => setSelectedExercise(null)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 80px)' }}>
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  {React.createElement(selectedExercise.icon, { className: "w-10 h-10 text-white" })}
                </div>
              </div>
              
              <div className="flex items-center justify-center space-x-4 mb-6">
                <span className={`px-4 py-2 ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-blue-100 text-blue-700'} rounded-full text-sm font-semibold`}>
                  {selectedExercise.category}
                </span>
                <span className={`px-4 py-2 ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-purple-100 text-purple-700'} rounded-full text-sm font-semibold`}>
                  {selectedExercise.duration}
                </span>
              </div>

              <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-700'} text-center mb-8 text-lg`}>{selectedExercise.description}</p>

              <div className="space-y-4">
                <h3 className={`font-bold text-xl ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>Instructions:</h3>
                {selectedExercise.instructions.map((instruction, index) => (
                  <div key={index} className={`${isDarkMode ? 'bg-gray-700' : 'bg-gradient-to-br from-blue-50 to-purple-50'} rounded-2xl p-4 border ${isDarkMode ? 'border-gray-600' : 'border-blue-100'}`}>
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold">
                        {index + 1}
                      </div>
                      <p className={`${isDarkMode ? 'text-gray-200' : 'text-gray-800'} pt-1`}>{instruction}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setSelectedExercise(null)}
                className="w-full mt-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-full font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Crisis Resources */}
      {showCrisis && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl`}>
            <div className="bg-red-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-6 h-6 text-white" />
                <h2 className="text-2xl font-bold text-white">Crisis Support</h2>
              </div>
              <button onClick={() => setShowCrisis(false)} className="p-2 hover:bg-red-700 rounded-full transition-colors">
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 80px)' }}>
              <div className={`${isDarkMode ? 'bg-red-900/30 border-red-800' : 'bg-red-50 border-red-200'} border-2 rounded-2xl p-6 mb-6`}>
                <h3 className={`text-xl font-bold ${isDarkMode ? 'text-red-300' : 'text-red-900'} mb-4 flex items-center`}>
                  <AlertCircle className="w-6 h-6 mr-2" />
                  IMMEDIATE HELP
                </h3>
                <div className="space-y-4">
                  <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-white'} rounded-xl p-4`}>
                    <p className={`font-semibold ${isDarkMode ? 'text-red-300' : 'text-red-900'} mb-2`}>If you're in immediate danger:</p>
                    <a href="tel:112" className="block w-full bg-red-600 hover:bg-red-700 text-white text-center py-3 rounded-lg font-bold text-lg transition-colors">
                      Call 112 (Emergency)
                    </a>
                  </div>

                  <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-white'} rounded-xl p-4`}>
                    <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1`}>AASRA Suicide Prevention</p>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-3`}>24/7 • Confidential • Mumbai-based</p>
                    <a href="tel:9820466626" className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-lg font-semibold transition-colors">
                      Call 9820466626
                    </a>
                  </div>

                  <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-white'} rounded-xl p-4`}>
                    <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1`}>Vandrevala Foundation</p>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-3`}>24/7 • Free • Multilingual</p>
                    <a href="tel:18602662345" className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center py-3 rounded-lg font-semibold transition-colors">
                      Call 1860 2662 345
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>Additional Resources</h3>
                
                <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>iCall - TISS</p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>Counseling service by trained professionals</p>
                  <a href="tel:9152987821" className={`${isDarkMode ? 'text-blue-400' : 'text-blue-600'} font-semibold`}>9152987821</a>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'} mt-1`}>Mon-Sat: 8 AM - 10 PM</p>
                </div>

                <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Snehi - Care & Support</p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>Emotional support helpline (Delhi)</p>
                  <a href="tel:01165978181" className={`${isDarkMode ? 'text-blue-400' : 'text-blue-600'} font-semibold`}>011-65978181</a>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'} mt-1`}>10 AM - 6 PM (Closed Sunday)</p>
                </div>

                <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Parivarthan Counselling</p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>Professional counseling (Bangalore)</p>
                  <a href="tel:07676602602" className={`${isDarkMode ? 'text-blue-400' : 'text-blue-600'} font-semibold`}>076766 02602</a>
                </div>

                <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Kiran Mental Health Helpline</p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>Ministry of Social Justice - 13 languages</p>
                  <a href="tel:18005990019" className={`${isDarkMode ? 'text-blue-400' : 'text-blue-600'} font-semibold`}>1800-599-0019</a>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'} mt-1`}>24/7 Toll-free</p>
                </div>

                <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Sumaitri</p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>Crisis intervention center (Delhi)</p>
                  <a href="tel:01123389090" className={`${isDarkMode ? 'text-blue-400' : 'text-blue-600'} font-semibold`}>011-23389090</a>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'} mt-1`}>2 PM - 10 PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl max-w-md w-full shadow-2xl animate-slide-up`}>
            <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-blue-500 to-purple-600'} px-6 py-4 flex items-center justify-between`}>
              <h2 className="text-2xl font-bold text-white">Settings</h2>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                <label className={`block font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-3`}>
                  Theme
                </label>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setIsDarkMode(false)}
                    className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                      !isDarkMode
                        ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg'
                        : isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    <Sun className="w-5 h-5 mx-auto" />
                  </button>
                  <button
                    onClick={() => setIsDarkMode(true)}
                    className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                      isDarkMode
                        ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    <Moon className="w-5 h-5 mx-auto" />
                  </button>
                </div>
              </div>

              <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                <label className={`block font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-3`}>
                  Text Size
                </label>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setFontSize('small')}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                      fontSize === 'small'
                        ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg'
                        : isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    Small
                  </button>
                  <button
                    onClick={() => setFontSize('medium')}
                    className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                      fontSize === 'medium'
                        ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg'
                        : isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    Medium
                  </button>
                  <button
                    onClick={() => setFontSize('large')}
                    className={`flex-1 py-2 rounded-lg text-lg font-semibold transition-all ${
                      fontSize === 'large'
                        ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg'
                        : isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    Large
                  </button>
                </div>
              </div>

              <button
                onClick={clearHistory}
                className={`w-full ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'} py-3 rounded-xl font-semibold transition-colors`}
              >
                Clear Conversation History
              </button>

              <button
                onClick={() => {
                  setShowSettings(false);
                  setShowCrisis(true);
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2"
              >
                <Phone className="w-5 h-5" />
                <span>Crisis Resources</span>
              </button>

              <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4 text-center`}>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  MindfulChat v1.0<br />
                  Your compassionate support companion
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
