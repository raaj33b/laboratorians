import { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, limit, where } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Image, Mic, Search, User, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { bn } from 'date-fns/locale';

const Chat = () => {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'), limit(100));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(messagesData);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !profile) return;

    const text = input.trim();
    setInput('');
    try {
      await addDoc(collection(db, 'messages'), {
        senderUid: profile.uid,
        senderName: profile.nameBn,
        senderPhoto: profile.photoURL || '',
        text,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Chat error:", error);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.map((msg, idx) => {
          const isMe = msg.senderUid === profile?.uid;
          const time = msg.createdAt ? formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true, locale: bn }) : '';

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-2 max-w-[80%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                {!isMe && (
                  <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center text-brand text-[10px] font-bold shrink-0 border border-brand/10">
                    {msg.senderName?.[0]}
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  {!isMe && <span className="text-[10px] text-app-text/40 ml-1">{msg.senderName}</span>}
                  <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-md ${
                    isMe 
                      ? 'bg-brand text-app-surface rounded-tr-none font-medium' 
                      : 'bg-app-surface text-app-text/90 rounded-tl-none border border-app-text/5'
                  }`}>
                    {msg.text}
                  </div>
                  <span className={`text-[8px] text-app-text/20 ${isMe ? 'text-right mr-1' : 'text-left ml-1'}`}>{time}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-app-bg border-t border-app-text/5">
        <div className="flex gap-2">
          <div className="flex-1 bg-app-surface rounded-2xl border border-app-text/10 px-4 py-3 flex items-center gap-2 focus-within:border-brand/50 transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="আড্ডা শুরু করো..."
              className="bg-transparent outline-none text-app-text w-full text-sm"
            />
            <button className="text-app-text/40 hover:text-brand transition-colors">
              <Mic className="w-4 h-4" />
            </button>
            <button className="text-app-text/40 hover:text-brand transition-colors">
              <Image className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-12 h-12 rounded-2xl bg-brand hover:bg-brand-accent text-app-surface flex items-center justify-center transition-all disabled:opacity-50 shadow-lg"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
