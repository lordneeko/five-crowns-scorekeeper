import { useCallback, useEffect, useState } from 'react';
import { GameSummaryView } from './components/GameSummaryView.tsx';
import { HomeView } from './components/HomeView.tsx';
import { NewGameModal } from './components/NewGameModal.tsx';
import { RulesModal } from './components/RulesModal.tsx';
import { ScoreboardView } from './components/ScoreboardView.tsx';
import { createNewGame, endGameEarly, saveRoundEntries, startTiebreakerRound } from './engine/rules.ts';
import type { GameRecord, PlayerRoundEntry, RoundNumber } from './engine/types.ts';
import {
  deleteGame,
  getActiveGameId,
  getGameById,
  listAllGames,
  saveGame,
  setActiveGameId,
} from './storage/db.ts';

function generateGameId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `fc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function App() {
  const [games, setGames] = useState<GameRecord[]>([]);
  const [currentGame, setCurrentGame] = useState<GameRecord | null>(null);
  const [undoStack, setUndoStack] = useState<GameRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewGameOpen, setIsNewGameOpen] = useState(false);
  const [rematchNames, setRematchNames] = useState<string[] | undefined>(undefined);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  const refreshGamesList = useCallback(async () => {
    const all = await listAllGames();
    setGames(all);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [all, activeId] = await Promise.all([listAllGames(), getActiveGameId()]);
        if (!mounted) return;
        setGames(all);
        if (activeId) {
          const found = all.find((g) => g.id === activeId) ?? (await getGameById(activeId));
          if (found && mounted) {
            setCurrentGame(found);
          }
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const persistAndSetGame = useCallback(
    async (nextGame: GameRecord, pushUndo = true) => {
      if (pushUndo && currentGame && currentGame.id === nextGame.id) {
        setUndoStack((prev) => [...prev.slice(-14), currentGame]);
      }
      setCurrentGame(nextGame);
      await saveGame(nextGame);
      await setActiveGameId(nextGame.id);
      await refreshGamesList();
    },
    [currentGame, refreshGamesList],
  );

  const handleStartNewGame = async (params: {
    title: string;
    playerNames: string[];
    startingRound: RoundNumber;
  }) => {
    const game = createNewGame({
      id: generateGameId(),
      title: params.title,
      playerNames: params.playerNames,
      startingRound: params.startingRound,
    });
    setUndoStack([]);
    setIsNewGameOpen(false);
    setRematchNames(undefined);
    await persistAndSetGame(game, false);
  };

  const handleSelectGame = async (gameId: string) => {
    const found = games.find((g) => g.id === gameId) ?? (await getGameById(gameId));
    if (!found) return;
    setUndoStack([]);
    setCurrentGame(found);
    await setActiveGameId(found.id);
  };

  const handleBackHome = async () => {
    setCurrentGame(null);
    setUndoStack([]);
    await setActiveGameId(null);
    await refreshGamesList();
  };

  const handleDeleteGame = async (gameId: string) => {
    await deleteGame(gameId);
    if (currentGame?.id === gameId) {
      setCurrentGame(null);
      setUndoStack([]);
    }
    await refreshGamesList();
  };

  const handleSaveRound = async (
    round: RoundNumber,
    entries: Record<string, Omit<PlayerRoundEntry, 'points'>>,
  ) => {
    if (!currentGame) return;
    const updated = saveRoundEntries(currentGame, round, entries);
    await persistAndSetGame(updated, true);
  };

  const handleUndo = async () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setCurrentGame(previous);
    await saveGame(previous);
    await refreshGamesList();
  };

  const handleStartTiebreaker = async () => {
    if (!currentGame) return;
    const updated = startTiebreakerRound(currentGame);
    await persistAndSetGame(updated, true);
  };

  const handleEndGameEarly = async () => {
    if (!currentGame) return;
    const updated = endGameEarly(currentGame);
    await persistAndSetGame(updated, true);
  };

  const handlePlayAgainSamePlayers = () => {
    if (!currentGame) return;
    setRematchNames(currentGame.players.map((p) => p.name));
    setIsNewGameOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center text-purple-200 text-sm font-semibold">
        Loading Five Crowns…
      </div>
    );
  }

  return (
    <>
      {currentGame ? (
        currentGame.status === 'completed' ? (
          <GameSummaryView
            game={currentGame}
            onBackHome={handleBackHome}
            onPlayAgainSamePlayers={handlePlayAgainSamePlayers}
            onStartTiebreaker={handleStartTiebreaker}
            onEditRound={handleSaveRound}
          />
        ) : (
          <ScoreboardView
            game={currentGame}
            canUndo={undoStack.length > 0}
            onUndo={handleUndo}
            onBackHome={handleBackHome}
            onOpenRules={() => setIsRulesOpen(true)}
            onSaveRound={handleSaveRound}
            onEndGame={handleEndGameEarly}
          />
        )
      ) : (
        <HomeView
          games={games}
          onNewGame={() => {
            setRematchNames(undefined);
            setIsNewGameOpen(true);
          }}
          onSelectGame={handleSelectGame}
          onDeleteGame={handleDeleteGame}
          onOpenRules={() => setIsRulesOpen(true)}
        />
      )}

      <NewGameModal
        key={rematchNames ? rematchNames.join(',') : 'default-new-game'}
        isOpen={isNewGameOpen}
        initialPlayerNames={rematchNames}
        onClose={() => setIsNewGameOpen(false)}
        onStartGame={handleStartNewGame}
      />

      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </>
  );
}

export default App;
