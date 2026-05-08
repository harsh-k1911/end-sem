import React, { useState, useEffect, useRef } from 'react';
import { fetchAIResponse } from '../../services/aiService';
import { getItem, setItem } from '../../utils/storage';
import { calculateSpeed } from '../../utils/haversine';
import { MessageSquare, X, Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import styles from './AIChatbot.module.css';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(getItem('chat_memory', []));
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleClearChat = () => {
    setMessages([]);
    setItem('chat_memory', []);
    toast.success('Chat cleared!');
  };

  const getContext = () => {
    // Collect context from localStorage
    const issHistory = getItem('iss_history', []);
    const newsData = getItem('news_cache', { articles: [] }).articles || [];
    
    let issContext = 'No ISS data yet.';
    if (issHistory.length > 0) {
      const current = issHistory[issHistory.length - 1];
      let speed = 'Calculating...';
      if (issHistory.length > 1) {
        const prev = issHistory[issHistory.length - 2];
        const calcSpeed = calculateSpeed(prev.latitude, prev.longitude, current.latitude, current.longitude, 15);
        if (calcSpeed > 0 && calcSpeed < 50000) {
          speed = `${calcSpeed.toFixed(2)} km/h`;
        }
      }
      issContext = `Current ISS Lat: ${current.latitude}, Long: ${current.longitude}, Speed: ${speed}`;
    }

    const newsContext = newsData.slice(0, 5).map(n => n.title).join(' | ');

    return `You are a Dashboard Assistant. Answer ONLY using the following data. If the answer is not here, say 'Data not available.' Context: [ISS Info: ${issContext}. News Headlines: ${newsContext}].\n\n`;
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = { text: inputValue.trim(), sender: 'user' };
    const updatedMessages = [...messages, userMessage].slice(-30);
    
    setMessages(updatedMessages);
    setItem('chat_memory', updatedMessages);
    setInputValue('');
    setIsTyping(true);

    try {
      const contextPrefix = getContext();
      
      // Mistral format: <s>[INST] Prompt [/INST]
      // We pass the context and the user's question
      const prompt = `<s>[INST] ${contextPrefix} User Question: ${userMessage.text} [/INST]`;
      
      const response = await fetchAIResponse(prompt);
      
      // The API often returns the prompt itself as part of the completion, we need to extract the answer.
      // With return_full_text: false, it usually just returns the answer.
      let cleanResponse = response;
      if (cleanResponse.includes('[/INST]')) {
        cleanResponse = cleanResponse.split('[/INST]')[1].trim();
      }

      const aiMessage = { text: cleanResponse, sender: 'ai' };
      const newHistory = [...updatedMessages, aiMessage].slice(-30);
      
      setMessages(newHistory);
      setItem('chat_memory', newHistory);
    } catch (error) {
      const errorMessage = { text: "Error communicating with AI. Please check your API key.", sender: 'ai' };
      setMessages([...updatedMessages, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button 
        className={`${styles.floatingBtn} ${isOpen ? styles.hidden : ''}`}
        onClick={() => setIsOpen(true)}
      >
        <MessageSquare />
      </button>

      <div className={`${styles.chatWindow} ${isOpen ? styles.open : ''}`}>
        <div className={styles.chatHeader}>
          <div className={styles.headerInfo}>
            <MessageSquare size={20} />
            <h3>Dashboard Assistant</h3>
          </div>
          <div className={styles.headerActions}>
            <button onClick={handleClearChat} title="Clear Chat" className={styles.actionBtn}>
              <Trash2 size={18} />
            </button>
            <button onClick={() => setIsOpen(false)} title="Close Chat" className={styles.actionBtn}>
              <X size={20} />
            </button>
          </div>
        </div>

        <div className={styles.chatBody}>
          {messages.length === 0 && (
            <div className={styles.emptyChat}>
              <p>Ask me about the ISS or space news!</p>
            </div>
          )}
          
          {messages.map((msg, idx) => (
            <div key={idx} className={`${styles.messageWrapper} ${msg.sender === 'user' ? styles.userMsgWrapper : styles.aiMsgWrapper}`}>
              <div className={`${styles.message} ${msg.sender === 'user' ? styles.userMessage : styles.aiMessage}`}>
                {msg.text}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className={`${styles.messageWrapper} ${styles.aiMsgWrapper}`}>
              <div className={`${styles.message} ${styles.aiMessage} ${styles.typingIndicator}`}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className={styles.chatInput}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask a question..."
            disabled={isTyping}
          />
          <button type="submit" disabled={!inputValue.trim() || isTyping}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </>
  );
};

export default AIChatbot;
