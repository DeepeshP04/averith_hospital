import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { api } from '../api';

const initialMessage = {
  role: 'agent',
  text: 'Hello! I can help with appointments, cancellations, doctors, and hospital information. What would you like to do?',
  options: ['Book an appointment', 'Cancel appointment', 'Find a doctor']
};

export default function AppointmentAgent() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [agentState, setAgentState] = useState('idle');
  const [context, setContext] = useState({});
  const [conversationToken, setConversationToken] = useState('');
  const messagesEnd = useRef(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (pathname === '/appointment') setOpen(true);
  }, [pathname]);

  useEffect(() => {
    const openAssistant = () => setOpen(true);
    const closeAssistant = () => setOpen(false);
    window.addEventListener('appointment-agent:open', openAssistant);
    window.addEventListener('appointment-agent:close', closeAssistant);
    return () => {
      window.removeEventListener('appointment-agent:open', openAssistant);
      window.removeEventListener('appointment-agent:close', closeAssistant);
    };
  }, []);

  const addMessage = (role, text, options = []) => {
    setMessages((current) => [...current, { role, text, options }]);
  };

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    setInput('');
    addMessage('user', text);
    setLoading(true);

    try {
      const body = await api('/agent/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          state: agentState,
          context,
          conversationToken
        })
      });
      setAgentState(body.data.state);
      setContext(body.data.context);
      setConversationToken(body.data.conversationToken || '');
      addMessage('agent', body.data.reply, body.data.options || []);
    } catch (error) {
      addMessage(
        'agent',
        `I could not complete that request: ${error.message}`,
        agentState === 'idle'
          ? ['Book an appointment', 'Find a doctor']
          : []
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button className="agent-launcher" onClick={() => setOpen(true)} aria-label="Open appointment assistant">
          <MessageCircle size={23} />
          <span>Appointment Assistant</span>
        </button>
      )}
      {open && (
        <section className="agent-panel" aria-label="Hospital appointment assistant">
          <header className="agent-header">
            <div className="agent-title">
              <span><Bot size={20} /></span>
              <div><strong>Averith Assistant</strong><small>Secure booking agent</small></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close appointment assistant">
              <X size={18} />
            </button>
          </header>

          <div className="agent-messages">
            {messages.map((message, index) => (
              <div className={`agent-message ${message.role}`} key={`${message.role}-${index}`}>
                {message.role === 'agent' && (
                  <span className="agent-avatar"><Bot size={15} /></span>
                )}
                <div>
                  <p>{message.text}</p>
                  {message.options?.length > 0 && (
                    <div className="agent-options">
                      {message.options.map((option) => (
                        <button
                          key={option}
                          onClick={() => sendMessage(option)}
                          disabled={loading}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="agent-message agent">
                <span className="agent-avatar"><Bot size={15} /></span>
                <div><p>Checking...</p></div>
              </div>
            )}
            <div ref={messagesEnd} />
          </div>

          <form
            className="agent-composer"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type your message..."
              aria-label="Message"
            />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Send message">
              <Send size={18} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
