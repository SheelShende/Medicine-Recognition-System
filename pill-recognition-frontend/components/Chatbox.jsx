import { useState, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

// 1. The new Streaming component that creates the typewriter effect
function StreamingText({ text }) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let i = 0;
    setDisplayedText("");
    const interval = setInterval(() => {
      i += 3; // Types smoothly without stalling on long FDA answers
      setDisplayedText(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 15);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <ReactMarkdown
      components={{
        p: ({ children }) => (
          <p style={{ margin: '0.35rem 0', lineHeight: '1.6' }}>{children}</p>
        ),
        ul: ({ children }) => (
          <ul style={{ margin: '0.4rem 0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol style={{ margin: '0.4rem 0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {children}
          </ol>
        ),
        li: ({ children }) => (
          <li style={{ lineHeight: '1.55' }}>{children}</li>
        ),
        strong: ({ children }) => (
          <strong style={{ fontWeight: '700', color: '#2D4337' }}>{children}</strong>
        ),
        h3: ({ children }) => (
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#2D4337', margin: '0.6rem 0 0.25rem 0', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
            {children}
          </h3>
        ),
      }}
    >
      {displayedText}
    </ReactMarkdown>
  );
}

// 2. Helper function for source badges
const parseBotResponse = (text) => {
  let source = null;
  let cleanText = text;

  if (text.startsWith("")) {
    source = 'fda';
    cleanText = text.replace("", "").trim();
  } else if (text.startsWith("")) {
    source = 'ai';
    cleanText = text.replace("", "").trim();
  } else if (text.startsWith("[Source: Hybrid FDA + AI]")) {
    source = 'hybrid';
    cleanText = text.replace("", "").trim();
  }

  return { source, cleanText };
};

export default function Chatbox({ drugName }) {
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!question.trim()) return;

    const userMessage = { role: "user", text: question };
    setChatHistory((prev) => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:8000/chat/", {
        drug_name: drugName,
        question: userMessage.text
      });
      
      const rawAnswer = response.data.answer;
      let safeText = "";
      
      if (typeof rawAnswer === 'string') {
        safeText = rawAnswer;
      } else if (Array.isArray(rawAnswer)) {
        safeText = rawAnswer[0]?.text || "Could not read text from AI array.";
      } else {
        safeText = rawAnswer?.content || JSON.stringify(rawAnswer);
      }
      
      const aiMessage = { role: "ai", text: safeText };
      setChatHistory((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage = { role: "ai", text: "Error connecting to the AI. Please try again." };
      setChatHistory((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

   return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '450px', 
      marginTop: '1.5rem',
      background: '#FCFDF9', 
      borderRadius: '24px',
      border: '1px solid #DCE1D5',
      boxShadow: '0 10px 30px -10px rgba(31, 45, 36, 0.08)',
      overflow: 'hidden'
    }}>
      
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '1.25rem',
        padding: '1.5rem',
        scrollBehavior: 'smooth'
      }}>
        {chatHistory.length === 0 && (
          <div style={{ 
            margin: 'auto', 
            textAlign: 'center', 
            color: '#56655B', 
            fontSize: '0.95rem',
            background: '#EEF0E8',
            padding: '1rem 1.5rem',
            borderRadius: '100px',
            border: '1px solid #DCE1D5'
          }}>
            Ask a medical question about <span style={{color: '#3A5445', fontWeight: '600'}}>{drugName}</span>
          </div>
        )}
        
        {chatHistory.map((msg, index) => {
          const isBot = msg.role === 'ai';
          const { source, cleanText } = isBot ? parseBotResponse(msg.text) : { source: null, cleanText: msg.text };

          return (
            <div key={index} style={{ 
              alignSelf: isBot ? 'flex-start' : 'flex-end',
              background: isBot ? '#EEF0E8' : 'linear-gradient(135deg, #3A5445 0%, #526E5D 100%)',
              color: isBot ? '#1F2D24' : '#FCFDF9',
              padding: '1rem 1.25rem',
              borderRadius: isBot ? '20px 20px 20px 4px' : '20px 20px 4px 20px',
              maxWidth: '80%',
              lineHeight: '1.6',
              fontSize: '0.95rem',
              border: isBot ? '1px solid #DCE1D5' : 'none',
              boxShadow: isBot ? '0 2px 6px rgba(31, 45, 36, 0.04)' : '0 6px 16px -4px rgba(58, 84, 69, 0.35)',
              animation: 'chatBubbleFade 0.4s ease-out'
            }}>
              
              {source === 'fda' && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '10px', padding: '3px 10px', borderRadius: '9999px', background: '#E6EFE8', border: '1px solid #BDD1C2', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700', color: '#2D4337' }}>
                  <span style={{ fontSize: '0.85rem'}}>🛡️</span> FDA VERIFIED
                </div>
              )}
              
              {source === 'ai' && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '10px', padding: '3px 10px', borderRadius: '9999px', background: '#F4EFE3', border: '1px solid #DDD0B6', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700', color: '#7D5A2A' }}>
                  <span style={{ fontSize: '0.85rem'}}>✨</span> AI KNOWLEDGE
                </div>
              )}

              {source === 'hybrid' && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '10px', padding: '3px 10px', borderRadius: '9999px', background: '#E7EFF0', border: '1px solid #BFD3D6', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700', color: '#2E5258' }}>
                  <span style={{ fontSize: '0.85rem'}}>🔄</span> FDA + AI CONTEXT
                </div>
              )}

              <div style={{ whiteSpace: isBot ? 'normal' : 'pre-wrap', fontWeight: isBot ? '400' : '500' }}>
                {isBot ? <StreamingText text={cleanText} /> : cleanText}
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ 
            alignSelf: 'flex-start', 
            background: '#EEF0E8', 
            padding: '1rem 1.25rem', 
            borderRadius: '20px 20px 20px 4px',
            color: '#56655B',
            fontSize: '0.9rem',
            border: '1px solid #DCE1D5',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'chatBubbleFade 0.3s ease-out'
          }}>
            <span style={{ animation: 'pulse 1.5s infinite' }}>Analyzing data...</span>
          </div>
        )}
      </div>

      <div style={{ 
        padding: '1rem', 
        background: '#F4F5F0',
        borderTop: '1px solid #DCE1D5' 
      }}>
        <div style={{
          display: 'flex',
          background: '#FCFDF9',
          borderRadius: '9999px', 
          padding: '0.35rem 0.35rem 0.35rem 1.25rem',
          border: '1px solid #C8D0BE',
          boxShadow: 'inset 0 1px 2px rgba(31, 45, 36, 0.04)'
        }}>
          <input 
            type="text" 
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            placeholder="Ask about side effects, dosage, etc..."
            style={{ 
              flex: 1,
              background: 'transparent', 
              border: 'none',
              color: '#1F2D24',
              fontSize: '0.95rem',
              outline: 'none'
            }}
          />
          <button 
            onClick={handleAsk}
            disabled={loading || !question.trim()}
            style={{
              padding: '0.6rem 1.5rem',
              background: (loading || !question.trim()) ? '#E2E6DC' : 'linear-gradient(135deg, #3A5445 0%, #526E5D 100%)',
              color: (loading || !question.trim()) ? '#8B988F' : '#FCFDF9',
              border: 'none',
              borderRadius: '9999px',
              cursor: (loading || !question.trim()) ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              fontSize: '0.9rem',
              letterSpacing: '0.5px',
              transition: 'all 0.2s ease',
              boxShadow: (loading || !question.trim()) ? 'none' : '0 4px 12px rgba(58, 84, 69, 0.3)'
            }}
          >
            Send
          </button>
        </div>
      </div>

      <style>
        {`
          @keyframes chatBubbleFade {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );
}