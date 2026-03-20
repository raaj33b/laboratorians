import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';
import Login from './pages/Login';
import ProfileSetup from './pages/ProfileSetup';
import Feed from './pages/Feed';
import Memories from './pages/Memories';
import Members from './pages/Members';
import Chat from './pages/Chat';
import Bot from './pages/Bot';
import { Gallery, Events, Polls, Notices, Fund, Settings } from './pages/ExtraPages';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, loading, isAuthReady } = useAuth();

  if (loading || !isAuthReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-app-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!profile && window.location.pathname !== '/profile-setup') {
    return <Navigate to="/profile-setup" />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/profile-setup" element={<ProtectedRoute><ProfileSetup /></ProtectedRoute>} />
          
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/" element={<Feed />} />
            <Route path="/memories" element={<Memories />} />
            <Route path="/members" element={<Members />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/bot" element={<Bot />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/events" element={<Events />} />
            <Route path="/polls" element={<Polls />} />
            <Route path="/notices" element={<Notices />} />
            <Route path="/fund" element={<Fund />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  </ThemeProvider>
  );
}
