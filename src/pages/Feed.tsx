import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, limit } from 'firebase/firestore';
import { db, storage } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { motion, AnimatePresence } from 'motion/react';
import { Image, Send, Heart, MessageCircle, Share2, Sparkles } from 'lucide-react';
import { generateNostalgiaQuote } from '../services/gemini';
import { formatDistanceToNow } from 'date-fns';
import { bn } from 'date-fns/locale';

const Feed = () => {
  const { profile } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [nostalgiaQuote, setNostalgiaQuote] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(postsData);
    });

    // Fetch daily nostalgia quote
    const fetchQuote = async () => {
      const quote = await generateNostalgiaQuote();
      setNostalgiaQuote(quote);
    };
    fetchQuote();

    return () => unsubscribe();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim() && !imageFile) return;
    if (!profile) return;

    setLoading(true);
    try {
      let imageUrl = '';
      if (imageFile) {
        const imageRef = ref(storage, `posts/${Date.now()}_${imageFile.name}`);
        await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, 'posts'), {
        authorUid: profile.uid,
        authorName: profile.nameBn,
        authorPhoto: profile.photoURL || '',
        content: newPost,
        imageUrl,
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
      });

      setNewPost('');
      setImageFile(null);
      setImagePreview(null);
    } catch (error) {
      console.error("Post error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Daily Nostalgia Quote */}
      {nostalgiaQuote && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-app-surface to-app-bg p-6 rounded-2xl border border-brand/20 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-40 transition-opacity">
            <Sparkles className="w-8 h-8 text-brand" />
          </div>
          <h3 className="text-brand text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> আজকের নস্টালজিয়া
          </h3>
          <p className="text-lg italic text-app-text/90 leading-relaxed font-serif">
            "{nostalgiaQuote}"
          </p>
        </motion.div>
      )}

      {/* Post Composer */}
      <div className="bg-app-surface p-4 rounded-2xl border border-app-text/5 shadow-lg">
        <div className="flex gap-3">
          {profile?.photoURL ? (
            <img src={profile.photoURL} alt="Me" className="w-10 h-10 rounded-full border border-brand/30" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-sm font-bold text-app-surface">
              {profile?.nameBn?.[0]}
            </div>
          )}
          <div className="flex-1">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="কী মনে পড়ছে, বন্ধু?"
              className="w-full bg-transparent outline-none text-app-text resize-none h-20 placeholder:text-app-text/30"
            />
            
            {imagePreview && (
              <div className="relative mt-2 rounded-xl overflow-hidden border border-app-text/10">
                <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-64 object-cover" />
                <button 
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  className="absolute top-2 right-2 bg-black/60 p-1 rounded-full text-white hover:bg-black/80"
                >
                  <Heart className="w-4 h-4 rotate-45" />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-app-text/5">
              <label className="flex items-center gap-2 text-app-text/60 hover:text-brand cursor-pointer transition-colors">
                <Image className="w-5 h-5" />
                <span className="text-sm">ছবি</span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
              <button
                onClick={handleSubmit}
                disabled={loading || (!newPost.trim() && !imageFile)}
                className="bg-brand hover:bg-brand-accent text-app-surface px-6 py-2 rounded-full font-bold flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? 'অপেক্ষা করুন...' : (
                  <>
                    <Send className="w-4 h-4" />
                    পোস্ট
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Feed Posts */}
      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}

const PostCard = ({ post }: { post: any }) => {
  const timeAgo = post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true, locale: bn }) : '';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-app-surface rounded-2xl border border-app-text/5 shadow-md overflow-hidden"
    >
      <div className="p-4">
        <div className="flex items-center gap-3 mb-4">
          {post.authorPhoto ? (
            <img src={post.authorPhoto} alt={post.authorName} className="w-10 h-10 rounded-full border border-brand/20" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-brand/20 flex items-center justify-center text-brand font-bold">
              {post.authorName?.[0]}
            </div>
          )}
          <div>
            <h4 className="font-bold text-app-text/90">{post.authorName}</h4>
            <p className="text-[10px] text-app-text/40">{timeAgo}</p>
          </div>
        </div>

        <p className="text-app-text/80 leading-relaxed mb-4 whitespace-pre-wrap">
          {post.content}
        </p>

        {post.imageUrl && (
          <div className="rounded-xl overflow-hidden border border-app-text/10 mb-4">
            <img src={post.imageUrl} alt="Post" className="w-full h-auto object-cover" referrerPolicy="no-referrer" />
          </div>
        )}

        <div className="flex items-center gap-6 pt-4 border-t border-app-text/5">
          <button className="flex items-center gap-2 text-app-text/40 hover:text-red-500 transition-colors">
            <Heart className="w-5 h-5" />
            <span className="text-xs">{post.likesCount || 0}</span>
          </button>
          <button className="flex items-center gap-2 text-app-text/40 hover:text-brand transition-colors">
            <MessageCircle className="w-5 h-5" />
            <span className="text-xs">{post.commentsCount || 0}</span>
          </button>
          <button className="flex items-center gap-2 text-app-text/40 hover:text-brand transition-colors ml-auto">
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default Feed;
