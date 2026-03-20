import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot as BotIcon, User, Sparkles, RefreshCw } from 'lucide-react';
import { chatWithBot } from '../services/gemini';
import { useAuth } from '../hooks/useAuth';

const Bot = () => {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: `সালাম বন্ধু ${profile?.nameBn || ''}! আমি ল্যাবরেটরিয়ান বট। আমাদের স্কুলের দিনগুলোর কথা মনে পড়ছে? কিছু জানতে চাও বা কোনো গল্প শুনতে চাও?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));
      
      const botResponse = await chatWithBot(userMessage, history);
      setMessages(prev => [...prev, { role: 'bot', text: botResponse }]);
    } catch (error) {
      console.error("Bot error:", error);
      setMessages(prev => [...prev, { role: 'bot', text: "দুঃখিত বন্ধু, একটু সমস্যা হয়েছে। আবার চেষ্টা করো।" }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestedPrompts = [
    "১৯৯৮ সালের বার্ষিক ক্রীড়া প্রতিযোগিতার গল্প বলো",
    "আমাদের গণিত স্যার কেমন ছিলেন?",
    "স্কুলের ক্যান্টিনের সিঙ্গারা কত টাকা ছিল?",
    "একটা নস্টালজিক কুইজ দাও",
    "আমাদের ব্যাচের জন্য একটা কবিতা লেখো",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-brand text-app-surface' : 'bg-app-surface text-brand border border-brand/20'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <BotIcon className="w-4 h-4" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                msg.role === 'user' 
                  ? 'bg-brand text-app-surface rounded-tr-none font-medium' 
                  : 'bg-app-surface text-app-text/90 rounded-tl-none border border-app-text/5'
              }`}>
                {msg.text}
              </div>
            </div>
          </motion.div>
        ))}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-app-surface text-brand border border-brand/20 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-app-surface text-app-text/40 rounded-tl-none border border-app-text/5 text-xs italic">
                বট ভাবছে...
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-app-bg border-t border-app-text/5">
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => setInput(prompt)}
                className="text-[10px] bg-app-surface hover:bg-brand/10 text-brand px-3 py-1.5 rounded-full border border-brand/20 transition-all font-medium"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <div className="flex-1 bg-app-surface rounded-2xl border border-app-text/10 px-4 py-3 flex items-center gap-2 focus-within:border-brand/50 transition-all">
            <Sparkles className="w-4 h-4 text-brand/40" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="বটকে কিছু জিজ্ঞেস করো..."
              className="bg-transparent outline-none text-app-text w-full text-sm"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="w-12 h-12 rounded-2xl bg-brand hover:bg-brand-accent text-app-surface flex items-center justify-center transition-all disabled:opacity-50 shadow-lg"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Bot;
