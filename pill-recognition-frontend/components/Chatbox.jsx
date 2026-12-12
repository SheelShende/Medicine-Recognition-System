import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://medlens-u9uu.onrender.com'
).replace(/\/+$/, '');

function parseBotResponse(rawText) {
  if (!rawText) return { source: null, cleanText: '' };

  const hybridRegex = /^\]*(?:Hybrid|Both|FDA\s*(?:&|\+|and)\s*General AI)[^\]]*\]\s*/i;
  const fdaRegex = /^\]*\]\s*/i;
  const aiRegex = /^\]*\]\s*/i;

  if (hybridRegex.test(rawText)) {
    return { source: 'hybrid', cleanText: rawText.replace(hybridRegex, '') };
  }
  if (fdaRegex.test(rawText)) {
    return { source: 'fda', cleanText: rawText.replace(fdaRegex, '') };
  }
  if (aiRegex.test(rawText)) {
    return { source: 'ai', cleanText: rawText.replace(aiRegex, '') };
  }

  return { source: null, cleanText: rawText };
}

function StreamingText({ text }) {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    const interval = setInterval(() => {
      i += 4;
      setDisplayedText(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 12);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <ReactMarkdown
      components={{
        p: ({ children }) => (
          <p style={{ margin: '0.35rem 0', lineHeight: '1.6' }}>{children}</p>
        ),
        ul: ({ children }) => (
          <ul
            style={{
              margin: '0.4rem 0',
              paddingLeft: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
            }}
          >
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol
            style={{
              margin: '0.4rem 0',
              paddingLeft: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
            }}
          >
            {children}
          </ol>
        ),
        li: ({ children }) => <li style={{ lineHeight: '1.55' }}>{children}</li>,
        strong: ({ children }) => (
          <strong style={{ fontWeight: '700', color: '#2D4337' }}>{children}</strong>
        ),
        h3: ({ children }) => (
          <h3
            style={{
              fontSize: '0.95rem',
              fontWeight: '700',
              color: '#2D4337',
              margin: '0.6rem 0 0.25rem 0',
              textTransform: 'uppercase',
              letterSpacing: '0.3px',
            }}
          >
            {children}
          </h3>
        ),
      }}
    >
      {displayedText}
    </ReactMarkdown>
  );
}

export default function Chatbox({
  drugName,
  externalPrompt,
  threadsByDrug: externalThreads,
  setThreadsByDrug: setExternalThreads,
}) {
  const [question, setQuestion] = useState('');
  const [localThreads, setLocalThreads] = useState({});
  const [loading, setLoading] = useState(false);

  const threadsByDrug = externalThreads ?? localThreads;
  const setThreadsByDrug = setExternalThreads ?? setLocalThreads;
  const messagesContainerRef = useRef(null);

  const activeKey = (drugName || 'default').toLowerCase();
  const chatHistory = threadsByDrug[activeKey] || [];

  useEffect(() => {
    if (chatHistory.length === 0 && !loading) return;
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [chatHistory.length, loading]);

  const sendQuestion = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || !drugName || loading) return;

    const targetKey = drugName.toLowerCase();
    setThreadsByDrug((prev) => ({
      ...prev,
      [targetKey]: [...(prev[targetKey] || []), { role: 'user', text: trimmed }],
    }));
    setQuestion('');
    setLoading(true);

    try {
      const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
const response = await axios.post(`${API_BASE_URL}/chat/`, {
  drug_name: drugName,
  question: userMessage,
});

      const answerText = response.data.answer || 'No response received from the medical assistant.';
      setThreadsByDrug((prev) => ({
        ...prev,
        [targetKey]: [...(prev[targetKey] || []), { role: 'ai', text: answerText }],
      }));
    } catch (error) {
      console.error('Chat error:', error);
      setThreadsByDrug((prev) => ({
        ...prev,
        [targetKey]: [
          ...(prev[targetKey] || []),
          { role: 'ai', text: 'Unable to reach the medical chat server. Please verify the backend is running.' },
        ],
      }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.text) {
      sendQuestion(externalPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt?.id]);

  const quickChips = [
    'Common Side Effects?',
    'Warnings & Precautions?',
    'Recommended Dosage?',
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: '640px',
        maxHeight: '720px',
        backgroundColor: '#FCFDF9',
        borderRadius: '24px',
        border: '1px solid #DCE1D5',
        boxShadow: '0 10px 30px -12px rgba(31, 45, 36, 0.08)',
        overflow: 'hidden',
      }}
    >
      {/* Card Header */}
      <div
        style={{
          padding: '1.35rem 1.5rem',
          borderBottom: '1px solid #E6EAE0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#FCFDF9',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '700', color: '#1F2D24' }}>
          Active Medical Insights — <span style={{ color: '#3A5445' }}>{drugName || 'None'}</span>
        </h2>
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            color: '#56655B',
            backgroundColor: '#EEF0E8',
            padding: '0.28rem 0.7rem',
            borderRadius: '9999px',
          }}
        >
          FDA RAG
        </span>
      </div>

      {/* Scrollable Chat Messages Area */}
      <div
        ref={messagesContainerRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.15rem',
          padding: '1.5rem',
        }}
      >
        {chatHistory.length === 0 && (
          <div
            style={{
              margin: 'auto',
              textAlign: 'center',
              maxWidth: '320px',
              padding: '1.5rem',
              borderRadius: '20px',
              backgroundColor: '#F4F5F0',
              border: '1px solid #DCE1D5',
              color: '#56655B',
              fontSize: '0.92rem',
              lineHeight: '1.5',
            }}
          >
            <div style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>🩺</div>
            Ask about dosage, side effects, or warnings for{' '}
            <strong style={{ color: '#2D4337' }}>{drugName}</strong>, or tap a quick prompt below.
          </div>
        )}

        {chatHistory.map((msg, index) => {
          const isBot = msg.role === 'ai';
          const { source, cleanText } = isBot
            ? parseBotResponse(msg.text)
            : { source: null, cleanText: msg.text };

          return (
            <div
              key={index}
              style={{
                alignSelf: isBot ? 'flex-start' : 'flex-end',
                background: isBot
                  ? '#EEF0E8'
                  : 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
                color: isBot ? '#1F2D24' : '#FCFDF9',
                padding: '0.95rem 1.2rem',
                borderRadius: isBot ? '20px 20px 20px 4px' : '20px 20px 4px 20px',
                maxWidth: '86%',
                lineHeight: '1.6',
                fontSize: '0.93rem',
                border: isBot ? '1px solid #DCE1D5' : 'none',
                boxShadow: isBot
                  ? '0 2px 6px rgba(31, 45, 36, 0.04)'
                  : '0 6px 16px -4px rgba(45, 67, 55, 0.35)',
                animation: 'chatBubbleFade 0.35s ease-out',
              }}
            >
              {isBot && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                  {(source === 'fda' || source === 'hybrid' || source === null) && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        backgroundColor: '#E3ECE5',
                        border: '1px solid #BDD1C2',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        letterSpacing: '0.4px',
                        color: '#2D4337',
                      }}
                    >
                      ✓ FDA VERIFIED
                    </span>
                  )}

                  {(source === 'ai' || source === 'hybrid' || source === null) && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        backgroundColor: '#F4EFE3',
                        border: '1px solid #DDD0B6',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        letterSpacing: '0.4px',
                        color: '#7D5A2A',
                      }}
                    >
                      ✨ AI KNOWLEDGE
                    </span>
                  )}
                </div>
              )}

              <div style={{ whiteSpace: isBot ? 'normal' : 'pre-wrap', fontWeight: isBot ? '400' : '500' }}>
                {isBot ? <StreamingText text={cleanText} /> : cleanText}
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            style={{
              alignSelf: 'flex-start',
              backgroundColor: '#EEF0E8',
              padding: '0.85rem 1.15rem',
              borderRadius: '20px 20px 20px 4px',
              color: '#56655B',
              fontSize: '0.88rem',
              border: '1px solid #DCE1D5',
            }}
          >
            Consulting FDA label & medical context...
          </div>
        )}
      </div>

      {/* Bottom Quick Chips + Input Bar */}
      <div
        style={{
          padding: '0.9rem 1.15rem 1.1rem 1.15rem',
          backgroundColor: '#F4F5F0',
          borderTop: '1px solid #DCE1D5',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.45rem',
            marginBottom: '0.7rem',
          }}
        >
          {quickChips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={loading || !drugName}
              onClick={() => sendQuestion(chip)}
              style={{
                padding: '0.35rem 0.8rem',
                borderRadius: '9999px',
                border: '1px solid #D2D8C8',
                backgroundColor: '#FCFDF9',
                color: '#2D4337',
                fontSize: '0.78rem',
                fontWeight: '600',
                cursor: loading || !drugName ? 'not-allowed' : 'pointer',
                transition: 'background 0.15s ease',
              }}
            >
              {chip}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FCFDF9',
            borderRadius: '9999px',
            padding: '0.35rem 0.35rem 0.35rem 1.15rem',
            border: '1px solid #C8D0BE',
            boxShadow: 'inset 0 1px 2px rgba(31, 45, 36, 0.04)',
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendQuestion(question)}
            placeholder="Ask about side effects, dosage, etc..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: '#1F2D24',
              fontSize: '0.92rem',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={() => sendQuestion(question)}
            disabled={loading || !question.trim()}
            style={{
              padding: '0.58rem 1.45rem',
              background:
                loading || !question.trim()
                  ? '#D8DDD1'
                  : 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
              color: loading || !question.trim() ? '#7B877E' : '#FCFDF9',
              border: 'none',
              borderRadius: '9999px',
              cursor: loading || !question.trim() ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              fontSize: '0.88rem',
              transition: 'all 0.2s ease',
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}