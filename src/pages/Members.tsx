import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, Briefcase, Phone, MessageCircle, Filter, User } from 'lucide-react';

const Members = () => {
  const [members, setMembers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('সব');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const membersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMembers(membersData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.nameBn?.toLowerCase().includes(search.toLowerCase()) || 
                          m.nameEn?.toLowerCase().includes(search.toLowerCase()) ||
                          m.batchRoll?.includes(search);
    
    if (filter === 'সব') return matchesSearch;
    if (filter === 'বিদেশে') return matchesSearch && m.currentCountry && m.currentCountry !== 'বাংলাদেশ';
    if (filter === 'বাংলাদেশে') return matchesSearch && (m.currentCountry === 'বাংলাদেশ' || !m.currentCountry);
    if (filter.startsWith('সেকশন')) return matchesSearch && m.section === filter.split(' ')[1];
    
    return matchesSearch;
  });

  const filterOptions = ['সব', 'বাংলাদেশে', 'বিদেশে', 'সেকশন ক', 'সেকশন খ', 'সেকশন গ', 'সেকশন ঘ'];

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-30 bg-app-bg pt-2 pb-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-app-text/30" />
          <input
            type="text"
            placeholder="বন্ধুর নাম বা রোল লেখো..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-app-surface rounded-2xl border border-app-text/10 pl-12 pr-4 py-4 outline-none text-app-text focus:border-brand/50 transition-all shadow-lg"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                filter === opt 
                  ? 'bg-brand text-app-surface border-brand' 
                  : 'bg-app-surface text-app-text/60 border-app-text/10 hover:border-brand/30'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredMembers.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </AnimatePresence>
          {filteredMembers.length === 0 && (
            <div className="text-center py-12 text-app-text/40">
              <User className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>কোনো বন্ধু খুঁজে পাওয়া যায়নি</p>
            </div>
          )}
        </div>
      )}

      <div className="bg-app-surface/50 p-6 rounded-2xl border border-dashed border-brand/20 text-center">
        <h3 className="text-brand font-bold mb-2">বন্ধুকে দাওয়াত দাও</h3>
        <p className="text-xs text-app-text/40 mb-4">আপনার যে বন্ধুরা এখনো যোগ দেয়নি তাদের ইনভাইট করুন</p>
        <button className="bg-brand text-app-surface px-6 py-2 rounded-full font-bold text-sm hover:bg-brand-accent transition-all">
          ইনভাইট লিংক শেয়ার করো
        </button>
      </div>
    </div>
  );
}

const MemberCard = ({ member }: { member: any }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-app-surface p-4 rounded-2xl border border-app-text/5 flex gap-4 items-center shadow-md hover:border-brand/30 transition-all group"
    >
      <div className="relative">
        {member.photoURL ? (
          <img src={member.photoURL} alt={member.nameBn} className="w-16 h-16 rounded-2xl object-cover border border-app-text/10" />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-brand/10 flex items-center justify-center text-brand font-bold text-xl">
            {member.nameBn?.[0]}
          </div>
        )}
        <div className="absolute -bottom-1 -right-1 bg-brand text-app-surface text-[8px] font-black px-1.5 py-0.5 rounded-md shadow-lg">
          রোল {member.batchRoll}
        </div>
      </div>

      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-bold text-app-text group-hover:text-brand transition-colors">{member.nameBn}</h4>
          <span className="text-[10px] bg-app-text/5 text-app-text/40 px-2 py-0.5 rounded-full">সেকশন {member.section}</span>
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-app-text/40 text-[10px]">
            <MapPin className="w-3 h-3" />
            <span>{member.currentCity || 'অজানা শহর'}, {member.currentCountry || 'বাংলাদেশ'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-app-text/40 text-[10px]">
            <Briefcase className="w-3 h-3" />
            <span>{member.profession || 'পেশা উল্লেখ নেই'}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button className="p-2 bg-app-text/5 hover:bg-brand/20 text-app-text/60 hover:text-brand rounded-xl transition-all">
          <MessageCircle className="w-4 h-4" />
        </button>
        <button className="p-2 bg-app-text/5 hover:bg-brand/20 text-app-text/60 hover:text-brand rounded-xl transition-all">
          <Phone className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

export default Members;
