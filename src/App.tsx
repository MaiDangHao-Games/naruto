import React, { useEffect } from 'react';
import { ChakraClickEffect } from './components/ChakraClickEffect';
import { LandscapeGuard } from './components/LandscapeGuard';
import { NetworkStatusBanner } from './components/NetworkStatusBanner';
import { preloadCoreAssets } from './components/SafeImage';
import { audioManager } from './engine/AudioManager';
import { AdminCmsScreen } from './screens/AdminCmsScreen';
import { ArenaLeaderboardScreen } from './screens/ArenaLeaderboardScreen';
import { AuthScreen } from './screens/AuthScreen';
import { BattleScreen } from './screens/BattleScreen';
import { CampaignScreen } from './screens/CampaignScreen';
import { FormationScreen } from './screens/FormationScreen';
import { GachaScreen } from './screens/GachaScreen';
import { GradeSelectScreen } from './screens/GradeSelectScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { NotebookScreen } from './screens/NotebookScreen';
import { SquadScreen } from './screens/SquadScreen';
import { syncAccountsWithServer, useAuthStore } from './store/authStore';
import { useGameStore } from './store/gameStore';

export const App: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const currentScreen = useGameStore((s) => s.currentScreen);

  useEffect(() => {
    preloadCoreAssets();
    void syncAccountsWithServer();
    const unlockAudio = () => audioManager.unlock();
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    if (user && currentScreen === 'battle') {
      audioManager.startBgm('battle');
    } else {
      audioManager.startBgm('lobby');
    }
  }, [user, currentScreen]);

  const renderScreen = () => {
    if (!user || currentScreen === 'auth') {
      return <AuthScreen />;
    }

    switch (currentScreen) {
      case 'lobby':
        return <LobbyScreen />;
      case 'campaign':
        return <CampaignScreen />;
      case 'grades':
        return <GradeSelectScreen />;
      case 'gacha':
        return <GachaScreen />;
      case 'formation':
        return <FormationScreen />;
      case 'squad':
        return <SquadScreen />;
      case 'notebook':
        return <NotebookScreen />;
      case 'arena':
        return <ArenaLeaderboardScreen />;
      case 'admin':
        return <AdminCmsScreen />;
      case 'battle':
        return <BattleScreen />;
      default:
        return <LobbyScreen />;
    }
  };

  return (
    <>
      {renderScreen()}
      <ChakraClickEffect />
      <NetworkStatusBanner />
      <LandscapeGuard />
    </>
  );
};

export default App;
