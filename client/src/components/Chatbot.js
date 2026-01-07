import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './Chatbot.css';

function Chatbot() {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: 'Hello! I\'m your AI healthcare assistant. How can I help you today? I can help with:\n• Symptom analysis\n• Appointment scheduling\n• Medical information\n• Health tips\n• Finding doctors'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const processMessage = async (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Add user message
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);
    setIsTyping(true);
    setInput('');

    // Simulate AI processing delay
    setTimeout(() => {
      let response = '';
      
      // Symptom analysis
      if (lowerMessage.includes('symptom') || lowerMessage.includes('pain') || lowerMessage.includes('hurt') || lowerMessage.includes('ache')) {
        response = analyzeSymptoms(userMessage);
      }
      // Appointment related
      else if (lowerMessage.includes('appointment') || lowerMessage.includes('schedule') || lowerMessage.includes('book')) {
        response = handleAppointmentQuery();
      }
      // Doctor search
      else if (lowerMessage.includes('doctor') || lowerMessage.includes('specialist') || lowerMessage.includes('physician')) {
        response = handleDoctorQuery(userMessage);
      }
      // Medical information
      else if (lowerMessage.includes('medicine') || lowerMessage.includes('drug') || lowerMessage.includes('medication')) {
        response = 'I can provide general information, but please consult with a doctor before taking any medication. What specific medication are you asking about?';
      }
      // Health tips
      else if (lowerMessage.includes('health') || lowerMessage.includes('tip') || lowerMessage.includes('advice') || lowerMessage.includes('prevent')) {
        response = getHealthTips();
      }
      // Greetings
      else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        response = 'Hello! How can I assist you with your healthcare needs today?';
      }
      // Help
      else if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
        response = 'I can help you with:\n• Analyzing symptoms\n• Scheduling appointments\n• Finding doctors by specialization\n• General health information\n• Health tips and advice\n\nWhat would you like to know?';
      }
      // Default response
      else {
        response = 'I understand you\'re asking about: "' + userMessage + '". Could you provide more details? I can help with symptoms, appointments, finding doctors, or general health questions.';
      }

      setMessages(prev => [...prev, { type: 'bot', text: response }]);
      setIsTyping(false);
    }, 1000);
  };

  const analyzeSymptoms = (symptoms) => {
    const symptomKeywords = {
      'fever': { severity: 'moderate', recommendation: 'Consult a doctor if fever persists for more than 3 days or is above 101°F' },
      'headache': { severity: 'mild', recommendation: 'Rest, stay hydrated, and consider over-the-counter pain relief. See a doctor if severe or persistent.' },
      'cough': { severity: 'mild', recommendation: 'Stay hydrated, use a humidifier. See a doctor if cough persists for more than a week or is severe.' },
      'chest pain': { severity: 'high', recommendation: 'This could be serious. Please seek immediate medical attention or call emergency services.' },
      'nausea': { severity: 'moderate', recommendation: 'Stay hydrated, eat light meals. See a doctor if persistent or severe.' },
      'dizziness': { severity: 'moderate', recommendation: 'Rest, stay hydrated. See a doctor if frequent or severe.' }
    };

    let foundSymptoms = [];
    for (const [symptom, info] of Object.entries(symptomKeywords)) {
      if (symptoms.toLowerCase().includes(symptom)) {
        foundSymptoms.push({ symptom, ...info });
      }
    }

    if (foundSymptoms.length > 0) {
      const analysis = foundSymptoms.map(s => 
        `• ${s.symptom.charAt(0).toUpperCase() + s.symptom.slice(1)} (${s.severity} severity): ${s.recommendation}`
      ).join('\n');
      
      return `Based on your symptoms, here's my analysis:\n\n${analysis}\n\n⚠️ Note: This is not a medical diagnosis. Please consult with a healthcare professional for proper evaluation.`;
    }

    return 'I understand you\'re experiencing symptoms. For accurate diagnosis and treatment, I recommend scheduling an appointment with a doctor. Would you like me to help you find a suitable doctor?';
  };

  const handleAppointmentQuery = async () => {
    try {
      const response = await axios.get('/api/doctors');
      const doctors = response.data;
      
      if (doctors.length > 0) {
        return `I can help you schedule an appointment! We have ${doctors.length} doctor(s) available. You can:\n\n1. Go to the Appointments section to schedule\n2. Browse available doctors in the Doctors section\n3. Tell me what type of doctor you need, and I can help you find one.\n\nWould you like to schedule an appointment now?`;
      }
      return 'To schedule an appointment, please add doctors first in the Doctors section, then go to Appointments to book.';
    } catch (error) {
      return 'I\'m having trouble accessing appointment information. Please try again later or use the Appointments section directly.';
    }
  };

  const handleDoctorQuery = async (query) => {
    try {
      const response = await axios.get('/api/doctors');
      const doctors = response.data;
      
      const specializations = ['cardiologist', 'neurologist', 'pediatrician', 'dermatologist', 'orthopedic', 'psychiatrist', 'gynecologist'];
      const queryLower = query.toLowerCase();
      const matchedSpecialization = specializations.find(spec => queryLower.includes(spec));
      
      if (matchedSpecialization) {
        const matchedDoctors = doctors.filter(d => 
          d.specialization?.toLowerCase().includes(matchedSpecialization)
        );
        
        if (matchedDoctors.length > 0) {
          const doctorList = matchedDoctors.map(d => 
            `• Dr. ${d.firstName} ${d.lastName} - ${d.specialization}`
          ).join('\n');
          return `I found ${matchedDoctors.length} ${matchedSpecialization}(s):\n\n${doctorList}\n\nYou can schedule an appointment with any of these doctors in the Appointments section.`;
        }
      }
      
      if (doctors.length > 0) {
        return `We have ${doctors.length} doctor(s) available. You can view all doctors in the Doctors section or tell me what type of specialist you need.`;
      }
      
      return 'No doctors are currently registered. Please add doctors in the Doctors section first.';
    } catch (error) {
      return 'I\'m having trouble accessing doctor information. Please try the Doctors section directly.';
    }
  };

  const getHealthTips = () => {
    const tips = [
      '💧 Stay hydrated - Drink at least 8 glasses of water daily',
      '🏃 Exercise regularly - Aim for 30 minutes of physical activity most days',
      '😴 Get enough sleep - 7-9 hours per night for adults',
      '🥗 Eat a balanced diet - Include fruits, vegetables, and whole grains',
      '🧘 Manage stress - Practice relaxation techniques like meditation',
      '🚭 Avoid smoking and limit alcohol consumption',
      '☀️ Get regular health checkups and screenings',
      '🤲 Wash hands frequently to prevent infections'
    ];
    
    return `Here are some general health tips:\n\n${tips.join('\n')}\n\nRemember: These are general guidelines. Consult with your doctor for personalized advice.`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      processMessage(input);
    }
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <div className="chatbot-title">
          <span className="chatbot-icon">🤖</span>
          <h2>AI Healthcare Assistant</h2>
        </div>
        <div className="chatbot-status">
          <span className="status-dot"></span>
          Online
        </div>
      </div>
      
      <div className="chatbot-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            <div className="message-content">
              {msg.text.split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < msg.text.split('\n').length - 1 && <br />}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="message bot">
            <div className="message-content typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <form className="chatbot-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chatbot-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
        />
        <button type="submit" className="chatbot-send-btn">
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}

export default Chatbot;


