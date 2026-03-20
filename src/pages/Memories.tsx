import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Image, Mic, Sparkles, Calendar, User, Heart, MessageCircle } from 'lucide-react';
import { generateMemoryStory } from '../services/gemini';
import { formatDistanceToNow } from 'date-fns';
import { bn } from 'date-fns/locale';

const Memories = () => {
  const { profile } = useAuth();
  const [memories, setMemories] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    story: '',
    year: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'memories'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const memoriesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMemories(memoriesData);
    });
    return () => unsubscribe();
  }, []);

  const handleAiStory = async () => {
    if (!formData.story) return;
    setAiLoading(true);
    const story = await generateMemoryStory(formData.story);
    setFormData({ ...formData, story });
    setAiLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.story || !profile) return;

    setLoading(true);
    try {
      let imageUrl = '';
      if (imageFile) {
        const imageRef = ref(storage, `memories/${Date.now()}_${imageFile.name}`);
        await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, 'memories'), {
        authorUid: profile.uid,
        authorName: profile.nameBn,
        title: formData.title,
        story: formData.story,
        year: formData.year,
        imageUrl,
        reactions: 0,
        createdAt: serverTimestamp(),
      });

      setFormData({ title: '', story: '', year: '' });
      setImageFile(null);
      setImagePreview(null);
      setIsAdding(false);
    } catch (error) {
      console.error("Memory error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-brand">স্মৃতির ঝাঁপি</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-brand hover:bg-brand-accent text-app-surface px-4 py-2 rounded-full font-bold flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" /> স্মৃতি যোগ করো
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-app-surface p-6 rounded-2xl border border-brand/20 shadow-xl"
          >
            <h3 className="text-lg font-bold text-app-text mb-4">নতুন স্মৃতি</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="স্মৃতির শিরোনাম"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-app-bg rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                required
              />
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="সাল (যেমন: ১৯৯৮)"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  className="w-1/3 bg-app-bg rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                />
                <label className="flex-1 flex items-center justify-center gap-2 bg-app-bg rounded-xl border border-app-text/10 px-4 py-3 cursor-pointer hover:bg-app-text/5 transition-colors">
                  <Image className="w-5 h-5 text-brand" />
                  <span className="text-sm text-app-text/60">ছবি যোগ করুন</span>
                  <input type="file" accept="image/*" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setImageFile(file);
                      setImagePreview(URL.createObjectURL(file));
                    }
                  }} className="hidden" />
                </label>
              </div>

              {imagePreview && (
                <div className="relative rounded-xl overflow-hidden border border-app-text/10">
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                  <button onClick={() => { setImageFile(null); setImagePreview(null); }} className="absolute top-2 right-2 bg-black/60 p-1 rounded-full text-white">
                    <Heart className="w-4 h-4 rotate-45" />
                  </button>
                </div>
              )}

              <div className="relative">
                <textarea
                  placeholder="আপনার স্মৃতি লিখুন..."
                  value={formData.story}
                  onChange={(e) => setFormData({ ...formData, story: e.target.value })}
                  className="w-full bg-app-bg rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50 h-40 resize-none"
                  required
                />
                <button
                  type="button"
                  onClick={handleAiStory}
                  disabled={aiLoading || !formData.story}
                  className="absolute bottom-4 right-4 bg-brand/10 hover:bg-brand/20 text-brand px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all border border-brand/20 disabled:opacity-50"
                >
                  <Sparkles className="w-3 h-3" /> {aiLoading ? 'গল্প লিখছে...' : 'AI দিয়ে গল্প লেখো'}
                </button>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 bg-app-text/5 hover:bg-app-text/10 text-app-text font-bold py-3 rounded-xl transition-all"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] bg-brand hover:bg-brand-accent text-app-surface font-bold py-3 rounded-xl transition-all disabled:opacity-50"
                >
                  {loading ? 'সেভ হচ্ছে...' : 'স্মৃতি জমা দিন'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-brand/20">
        {memories.map((memory) => (
          <MemoryCard key={memory.id} memory={memory} />
        ))}
      </div>
    </div>
  );
}

const MemoryCard = ({ memory }: { memory: any }) => {
  const timeAgo = memory.createdAt ? formatDistanceToNow(memory.createdAt.toDate(), { addSuffix: true, locale: bn }) : '';

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="relative pl-10"
    >
      <div className="absolute left-2 top-2 w-4 h-4 rounded-full bg-brand border-4 border-app-bg z-10" />
      
      <div className="bg-app-surface rounded-2xl border border-app-text/5 shadow-lg overflow-hidden">
        {memory.imageUrl && (
          <img src={memory.imageUrl} alt={memory.title} className="w-full h-48 object-cover opacity-80" referrerPolicy="no-referrer" />
        )}
        <div className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="bg-brand/10 text-brand text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {memory.year || 'অজানা সাল'}
            </span>
            <span className="text-[10px] text-app-text/40">{timeAgo}</span>
          </div>
          
          <h4 className="text-xl font-bold text-app-text mb-2">{memory.title}</h4>
          <p className="text-sm text-app-text/70 leading-relaxed mb-4 whitespace-pre-wrap font-serif italic">
            "{memory.story}"
          </p>
          
          <div className="flex items-center justify-between pt-4 border-t border-app-text/5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-brand/20 flex items-center justify-center text-[10px] font-bold text-brand">
                {memory.authorName?.[0]}
              </div>
              <span className="text-xs text-app-text/60">{memory.authorName}</span>
            </div>
            <button className="flex items-center gap-1.5 text-brand text-xs font-bold hover:underline">
              <Heart className="w-4 h-4" /> আমিও মনে করি!
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Memories;
