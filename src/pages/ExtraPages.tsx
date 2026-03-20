import { motion } from 'motion/react';
import { Camera, Calendar, BarChart2, Bell, Wallet, Settings as SettingsIcon, LogOut, Moon, Sun } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useTheme } from '../hooks/useTheme';

const Placeholder = ({ title, icon: Icon }: { title: string, icon: any }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
    <div className="w-20 h-20 rounded-full bg-app-surface border border-brand/20 flex items-center justify-center text-brand">
      <Icon className="w-10 h-10" />
    </div>
    <h2 className="text-2xl font-bold text-app-text">{title}</h2>
    <p className="text-app-text/40 max-w-xs">এই ফিচারটি শীঘ্রই আসছে! আমাদের সাথেই থাকুন।</p>
  </div>
);

export const Gallery = () => <Placeholder title="গ্যালারি" icon={Camera} />;
export const Events = () => <Placeholder title="ইভেন্ট" icon={Calendar} />;
export const Polls = () => <Placeholder title="ভোট দাও" icon={BarChart2} />;
export const Notices = () => <Placeholder title="নোটিশ বোর্ড" icon={Bell} />;
export const Fund = () => <Placeholder title="ব্যাচ ফান্ড" icon={Wallet} />;

export const Settings = () => {
  const handleLogout = () => signOut(auth);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand mb-6">সেটিংস</h2>
      
      <div className="bg-app-surface rounded-2xl border border-app-text/5 overflow-hidden">
        <button 
          onClick={toggleTheme}
          className="w-full flex items-center justify-between p-4 hover:bg-app-text/5 transition-colors border-b border-app-text/5"
        >
          <div className="flex items-center gap-4">
            {theme === 'dark' ? <Moon className="w-5 h-5 text-app-text/40" /> : <Sun className="w-5 h-5 text-app-text/40" />}
            <span className="font-medium text-app-text">{theme === 'dark' ? 'ডার্ক মোড' : 'লাইট মোড'}</span>
          </div>
          <div className={`w-12 h-6 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-brand' : 'bg-gray-300'}`}>
            <div className={`w-4 h-4 bg-white rounded-full transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-0'}`} />
          </div>
        </button>
        <button className="w-full flex items-center justify-between p-4 hover:bg-app-text/5 transition-colors border-b border-app-text/5">
          <div className="flex items-center gap-4">
            <SettingsIcon className="w-5 h-5 text-app-text/40" />
            <span className="font-medium text-app-text">প্রোফাইল এডিট করো</span>
          </div>
        </button>
        <button className="w-full flex items-center justify-between p-4 hover:bg-app-text/5 transition-colors border-b border-app-text/5">
          <div className="flex items-center gap-4">
            <Bell className="w-5 h-5 text-app-text/40" />
            <span className="font-medium text-app-text">নোটিফিকেশন</span>
          </div>
        </button>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-between p-4 hover:bg-red-500/10 transition-colors text-red-500"
        >
          <div className="flex items-center gap-4">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">লগ আউট</span>
          </div>
        </button>
      </div>

      <div className="text-center py-10 opacity-20 grayscale">
        <img src="https://picsum.photos/seed/school/200/200" alt="School" className="w-24 h-24 mx-auto rounded-full mb-4" referrerPolicy="no-referrer" />
        <p className="text-xs font-bold uppercase tracking-widest text-app-text">Laboratorians SSC-2000</p>
        <p className="text-[10px] mt-1 text-app-text">Version 1.0.0</p>
      </div>
    </div>
  );
};
