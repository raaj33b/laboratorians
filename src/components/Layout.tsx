import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, MessageCircle, Camera, Users, Bot as BotIcon, Settings, Bell, Menu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const Layout = () => {
  const { profile } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { path: '/', icon: Home, label: 'হোম' },
    { path: '/chat', icon: MessageCircle, label: 'আড্ডা' },
    { path: '/memories', icon: Camera, label: 'স্মৃতি' },
    { path: '/members', icon: Users, label: 'বন্ধুরা' },
    { path: '/bot', icon: BotIcon, label: 'বট' },
  ];

  const sidebarItems = [
    { path: '/gallery', icon: Camera, label: 'গ্যালারি' },
    { path: '/events', icon: Bell, label: 'ইভেন্ট' },
    { path: '/polls', icon: Bell, label: 'ভোট' },
    { path: '/notices', icon: Bell, label: 'নোটিশ' },
    { path: '/fund', icon: Bell, label: 'ফান্ড' },
    { path: '/settings', icon: Settings, label: 'সেটিংস' },
  ];

  return (
    <div className="min-h-screen bg-app-bg text-app-text pb-16">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-app-surface border-b border-app-text/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsSidebarOpen(true)} className="p-1">
            <Menu className="w-6 h-6 text-brand" />
          </button>
          <h1 className="text-xl font-bold text-brand">Laboratorians</h1>
        </div>
        <div className="flex items-center gap-4">
          <Bell className="w-6 h-6 text-app-text/60" />
          {profile?.photoURL ? (
            <img src={profile.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-brand" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-xs font-bold text-app-surface">
              {profile?.nameBn?.[0]}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto p-4">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-app-surface border-t border-app-text/10 flex justify-around py-2 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 transition-colors ${
                isActive ? 'text-brand' : 'text-app-text/40'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-app-surface shadow-xl p-6"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-brand">মেনু</h2>
              </div>
              <div className="flex flex-col gap-4">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-4 text-app-text/80 hover:text-brand transition-colors py-2"
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
