'use client';

import { useState, useEffect, useRef } from 'react';

interface MenuItem {
  name: string;
  price: string;
  category: string;
}

const menuItems: MenuItem[] = [
  { name: 'Espresso', price: '₹80', category: 'coffee' },
  { name: 'Cappuccino', price: '₹120', category: 'coffee' },
  { name: 'Latte', price: '₹140', category: 'coffee' },
  { name: 'Americano', price: '₹100', category: 'coffee' },
  { name: 'Cold Coffee', price: '₹150', category: 'coffee' },
  { name: 'Masala Chai', price: '₹60', category: 'tea' },
  { name: 'Green Tea', price: '₹70', category: 'tea' },
  { name: 'Croissant', price: '₹90', category: 'food' },
  { name: 'Sandwich', price: '₹150', category: 'food' },
  { name: 'Brownie', price: '₹110', category: 'food' },
];

export default function Home() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [browserSupport, setBrowserSupport] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setBrowserSupport(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'hi-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setError('');
      };

      recognition.onresult = (event: any) => {
        const speechResult = event.results[0][0].transcript;
        setTranscript(speechResult);
        processOrder(speechResult);
      };

      recognition.onerror = (event: any) => {
        setError(`Error: ${event.error}`);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const processOrder = (text: string) => {
    const lowerText = text.toLowerCase();
    let foundItems: string[] = [];
    let totalPrice = 0;

    menuItems.forEach(item => {
      const itemNameLower = item.name.toLowerCase();
      if (lowerText.includes(itemNameLower) ||
          lowerText.includes(itemNameLower.replace(' ', ''))) {
        foundItems.push(item.name);
        totalPrice += parseInt(item.price.replace('₹', ''));
      }
    });

    // Hindi keywords detection
    const hindiGreetings = ['नमस्ते', 'hello', 'हेलो'];
    const hindiOrdering = ['चाहिए', 'दो', 'लाओ', 'order', 'chahiye', 'do', 'lao'];

    let responseText = '';

    if (hindiGreetings.some(word => lowerText.includes(word)) && foundItems.length === 0) {
      responseText = 'नमस्ते! Coffee Shop में आपका स्वागत है। आप क्या order करना चाहेंगे?';
    } else if (foundItems.length > 0) {
      responseText = `बिल्कुल! मैं आपके लिए ${foundItems.join(', ')} तैयार कर रहा हूं। `;
      responseText += `Total amount: ₹${totalPrice}। `;
      responseText += 'कुछ और चाहिए?';
    } else if (hindiOrdering.some(word => lowerText.includes(word))) {
      responseText = 'कृपया menu से अपना order बताएं। हमारे पास coffee, tea और snacks उपलब्ध हैं।';
    } else if (lowerText.includes('menu') || lowerText.includes('मेनू')) {
      responseText = 'हमारे पास Espresso, Cappuccino, Latte, Americano, Cold Coffee, Masala Chai, Green Tea और बहुत कुछ है। नीचे पूरा menu देखें।';
    } else if (lowerText.includes('price') || lowerText.includes('कीमत')) {
      responseText = 'सभी items की कीमत नीचे menu में दी गई है। Coffee ₹80 से शुरू होती है।';
    } else if (lowerText.includes('धन्यवाद') || lowerText.includes('thank') || lowerText.includes('thanks')) {
      responseText = 'धन्यवाद! फिर आइएगा। Good day!';
    } else {
      responseText = 'मुझे समझ नहीं आया। कृपया फिर से बोलें या menu देखें।';
    }

    setResponse(responseText);
    speak(responseText);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'hi-IN';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (recognitionRef.current) {
      setTranscript('');
      setResponse('');
      recognitionRef.current.start();
    }
  };

  if (!browserSupport) {
    return (
      <div className="container">
        <div className="card">
          <div className="header">
            <h1>☕ Coffee Shop Voice Agent</h1>
          </div>
          <div className="error">
            आपका browser voice recognition support नहीं करता। कृपया Chrome या Edge का उपयोग करें।
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <h1>☕ Coffee Shop Voice Agent</h1>
          <p>माइक पर क्लिक करें और अपना order बोलें</p>
        </div>

        <button
          onClick={startListening}
          disabled={isListening}
          className={`voice-button ${isListening ? 'listening' : ''}`}
        >
          {isListening ? '🎙️' : '🎤'}
        </button>

        <div className="status">
          {isListening ? '🔴 सुन रहा हूं...' : '⚪ बोलने के लिए तैयार'}
        </div>

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        {transcript && (
          <div className="transcript">
            <span className="transcript-label">आपने कहा:</span>
            <div className="transcript-text">{transcript}</div>
          </div>
        )}

        {response && (
          <div className="response">
            <span className="response-label">जवाब:</span>
            <div className="response-text">{response}</div>
          </div>
        )}

        <div className="info">
          💡 Tip: "Hello", "Cappuccino chahiye", "Menu dikhao", या "Thank you" जैसे बोलें
        </div>

        <div className="menu">
          <h3>📋 हमारा Menu</h3>
          <div className="menu-grid">
            {menuItems.map((item, index) => (
              <div key={index} className="menu-item">
                <h4>{item.name}</h4>
                <p>{item.price}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
