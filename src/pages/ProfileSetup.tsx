import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { motion } from 'motion/react';
import { Camera, Save } from 'lucide-react';

const ProfileSetup = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    nameBn: '',
    nameEn: '',
    batchRoll: '',
    section: 'ক',
    currentCity: '',
    currentCountry: '',
    profession: '',
    phoneNumber: '',
    favoriteMemory: '',
  });
  
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      navigate('/');
    }
  }, [profile, navigate]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!formData.nameBn || !formData.batchRoll || !formData.section) {
      setError('অনুগ্রহ করে সব প্রয়োজনীয় তথ্য পূরণ করুন।');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let photoURL = '';
      if (photoFile) {
        const photoRef = ref(storage, `profiles/${user.uid}`);
        await uploadBytes(photoRef, photoFile);
        photoURL = await getDownloadURL(photoRef);
      }

      await setDoc(doc(db, 'users', user.uid), {
        ...formData,
        uid: user.uid,
        photoURL,
        role: 'member',
        isApproved: false,
        createdAt: serverTimestamp(),
      });

      navigate('/');
    } catch (err: any) {
      setError('প্রোফাইল সেভ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app-bg p-6 pb-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto"
      >
        <h1 className="text-3xl font-bold text-brand mb-2">প্রোফাইল সেটআপ</h1>
        <p className="text-app-text/60 mb-8">আপনার তথ্য দিয়ে বন্ধুদের সাথে যুক্ত হন</p>

        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photo Upload */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative w-32 h-32 rounded-full bg-app-surface border-2 border-dashed border-brand/30 flex items-center justify-center overflow-hidden">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-8 h-8 text-brand/40" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
            <p className="text-xs text-brand mt-2">প্রোফাইল ছবি দিন</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-app-text/60 mb-1">পুরো নাম (বাংলায়) *</label>
              <input
                type="text"
                value={formData.nameBn}
                onChange={(e) => setFormData({ ...formData, nameBn: e.target.value })}
                className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                placeholder="যেমন: মোঃ রহিম আলী"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-app-text/60 mb-1">Name in English</label>
              <input
                type="text"
                value={formData.nameEn}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                placeholder="e.g. Md. Rahim Ali"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-app-text/60 mb-1">ব্যাচ রোল নম্বর *</label>
                <input
                  type="text"
                  value={formData.batchRoll}
                  onChange={(e) => setFormData({ ...formData, batchRoll: e.target.value })}
                  className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                  placeholder="যেমন: ১২৩"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-app-text/60 mb-1">সেকশন *</label>
                <select
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                  required
                >
                  <option value="ক">ক</option>
                  <option value="খ">খ</option>
                  <option value="গ">গ</option>
                  <option value="ঘ">ঘ</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-app-text/60 mb-1">বর্তমান শহর</label>
                <input
                  type="text"
                  value={formData.currentCity}
                  onChange={(e) => setFormData({ ...formData, currentCity: e.target.value })}
                  className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                  placeholder="যেমন: ঢাকা"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-app-text/60 mb-1">দেশ</label>
                <input
                  type="text"
                  value={formData.currentCountry}
                  onChange={(e) => setFormData({ ...formData, currentCountry: e.target.value })}
                  className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                  placeholder="যেমন: বাংলাদেশ"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-app-text/60 mb-1">পেশা</label>
              <input
                type="text"
                value={formData.profession}
                onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50"
                placeholder="যেমন: ইঞ্জিনিয়ার"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-app-text/60 mb-1">একটি প্রিয় স্কুল স্মৃতি</label>
              <textarea
                value={formData.favoriteMemory}
                onChange={(e) => setFormData({ ...formData, favoriteMemory: e.target.value })}
                className="w-full bg-app-surface rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text focus:border-brand/50 h-24 resize-none"
                placeholder="আপনার স্কুলের কোনো মজার স্মৃতি লিখুন..."
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand hover:bg-brand-accent text-app-surface font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'সেভ হচ্ছে...' : (
              <>
                <Save className="w-5 h-5" />
                প্রোফাইল সেভ করো
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ProfileSetup;
