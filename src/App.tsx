import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { AuthView } from './components/AuthView.tsx';
import { ExploreView } from './components/explore/ExploreView.tsx';
import { LoadingScreen } from './components/LoadingScreen.tsx';
import { Navbar } from './components/Navbar.tsx';
import { NotesView } from './components/notes/NotesView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import type { ActiveTab } from './types/app.ts';

function AppShell() {
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [loggingOut, setLoggingOut] = useState(false);

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <AuthView />;
  }

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setActiveTab('explore');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] pb-20 md:pb-12">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        username={user.username}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === 'explore' && <ExploreView />}
        {activeTab === 'notes' && (
          <NotesView onGoToExplore={() => setActiveTab('explore')} />
        )}
        {activeTab === 'settings' && <SettingsView />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
