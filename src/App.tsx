import { useEffect, useState } from 'react';
import { GEAR_TIMES, RALLY_STAGE_COUNT } from './constants';
import { useI18n } from './i18n';
import type { GameMode, GameState, Gear, Player, StageData, TokenBreakdown, TurnEntry } from './types';
import { getNextSuggestedPlayerId, getPlayerTurns } from './utils/scoring';
import { clearGameState, loadGameState, saveGameState } from './utils/storage';
import { ConfirmModal } from './components/ConfirmModal';
import { Header } from './components/Header';
import { NewTurnModal } from './components/NewTurnModal';
import { PriorityHelpModal } from './components/PriorityHelpModal';
import { RallyResultsScreen } from './components/RallyResultsScreen';
import { SetupScreen } from './components/SetupScreen';
import { StageActiveScreen } from './components/StageActiveScreen';
import { StageEndScreen } from './components/StageEndScreen';

function createInitialStages(mode: GameMode): StageData[] {
  const count = mode === 'rally' ? RALLY_STAGE_COUNT : 1;
  return Array.from({ length: count }, (_, idx) => ({
    stageNumber: idx + 1,
    turns: [],
    adjustments: {},
    finalized: false,
  }));
}

function createInitialGameState(): GameState {
  return {
    mode: 'rally',
    players: [],
    stages: createInitialStages('rally'),
    currentStageIndex: 0,
    screen: 'setup',
    createdAt: Date.now(),
  };
}

export default function App() {
  const { t } = useI18n();
  const [game, setGame] = useState<GameState>(() => loadGameState() ?? createInitialGameState());
  const [isTurnModalOpen, setIsTurnModalOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showEmptyStageConfirm, setShowEmptyStageConfirm] = useState(false);
  const [pendingDeleteTurn, setPendingDeleteTurn] = useState<{ turn: TurnEntry; player: Player } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (game.players.length > 0 && game.screen !== 'setup') {
      saveGameState(game);
    }
  }, [game]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentStage = game.stages[game.currentStageIndex] ?? game.stages[0];

  const handleStartGame = (mode: GameMode, players: Player[]) => {
    const next: GameState = {
      mode,
      players,
      stages: createInitialStages(mode),
      currentStageIndex: 0,
      screen: 'stage-active',
      createdAt: Date.now(),
    };
    setGame(next);
    saveGameState(next);
  };

  const handleSaveTurn = (playerId: string, gear: Gear, secondTokensDelta: number) => {
    const player = game.players.find((p) => p.id === playerId);
    const newTurn: TurnEntry = {
      id: `turn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      playerId,
      gear,
      secondTokensDelta,
      timestamp: Date.now(),
    };
    setGame((prev) => ({
      ...prev,
      stages: prev.stages.map((stage, idx) =>
        idx === prev.currentStageIndex ? { ...stage, turns: [...stage.turns, newTurn] } : stage
      ),
    }));
    setIsTurnModalOpen(false);
    if (player) {
      if (secondTokensDelta !== 0) {
        const formattedTokens =
          secondTokensDelta > 0 ? `+${secondTokensDelta}` : `${secondTokensDelta}`;
        setToast(
          t('stage.turnSavedWithTokens', {
            name: player.name,
            gear,
            seconds: GEAR_TIMES[gear],
            tokens: formattedTokens,
          })
        );
      } else {
        setToast(t('stage.turnSaved', { name: player.name, gear, seconds: GEAR_TIMES[gear] }));
      }
    }
  };

  const handleUndoLastTurn = () => {
    if (!currentStage || currentStage.turns.length === 0) return;
    setGame((prev) => ({
      ...prev,
      stages: prev.stages.map((stage, idx) =>
        idx === prev.currentStageIndex ? { ...stage, turns: stage.turns.slice(0, -1) } : stage
      ),
    }));
    setToast(t('stage.turnRemoved'));
  };

  const confirmDeleteTurn = () => {
    if (!pendingDeleteTurn) return;
    const targetId = pendingDeleteTurn.turn.id;
    setGame((prev) => ({
      ...prev,
      stages: prev.stages.map((stage, idx) =>
        idx === prev.currentStageIndex
          ? { ...stage, turns: stage.turns.filter((item) => item.id !== targetId) }
          : stage
      ),
    }));
    setPendingDeleteTurn(null);
    setToast(t('stage.turnRemoved'));
  };

  const handleRequestEndStage = () => {
    const someoneHasZeroTurns = game.players.some(
      (p) => getPlayerTurns(currentStage, p.id).length === 0
    );
    if (someoneHasZeroTurns) {
      setShowEmptyStageConfirm(true);
    } else {
      setGame((prev) => ({ ...prev, screen: 'stage-end' }));
    }
  };

  const handleUpdateTokens = (playerId: string, tokens: TokenBreakdown) => {
    setGame((prev) => ({
      ...prev,
      stages: prev.stages.map((stage, idx) => {
        if (idx !== prev.currentStageIndex) return stage;
        const existing = stage.adjustments[playerId] ?? { tokens, retired: false };
        return {
          ...stage,
          adjustments: {
            ...stage.adjustments,
            [playerId]: { ...existing, tokens },
          },
        };
      }),
    }));
  };

  const handleToggleRetired = (playerId: string, retired: boolean) => {
    setGame((prev) => ({
      ...prev,
      stages: prev.stages.map((stage, idx) => {
        if (idx !== prev.currentStageIndex) return stage;
        const existing = stage.adjustments[playerId] ?? {
          tokens: { minus1: 0, minus3: 0, minus5: 0, manual: 0 },
          retired: false,
        };
        return {
          ...stage,
          adjustments: {
            ...stage.adjustments,
            [playerId]: { ...existing, retired },
          },
        };
      }),
    }));
  };

  const handleAdvanceFromStageEnd = () => {
    const isLast = game.mode === 'single' || game.currentStageIndex >= RALLY_STAGE_COUNT - 1;
    setGame((prev) => {
      const updatedStages = prev.stages.map((s, idx) =>
        idx === prev.currentStageIndex ? { ...s, finalized: true } : s
      );
      if (isLast) {
        return { ...prev, stages: updatedStages, screen: 'results' };
      }
      return {
        ...prev,
        stages: updatedStages,
        currentStageIndex: prev.currentStageIndex + 1,
        screen: 'stage-active',
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRematch = () => {
    setGame((prev) => ({
      ...prev,
      stages: createInitialStages(prev.mode),
      currentStageIndex: 0,
      screen: 'stage-active',
      createdAt: Date.now(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetToSetup = () => {
    clearGameState();
    setShowResetConfirm(false);
    setGame((prev) => ({
      ...createInitialGameState(),
      mode: prev.mode,
      players: prev.players,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const suggestedPlayerId = getNextSuggestedPlayerId(currentStage, game.players);

  return (
    <>
      <div className="app-backdrop" aria-hidden="true" />
      <div className="app-shell">
        <Header
          screen={game.screen}
          mode={game.mode}
          stageNumber={currentStage.stageNumber}
          totalStages={game.stages.length}
          onOpenHelp={() => setIsHelpOpen(true)}
          onRequestReset={() => setShowResetConfirm(true)}
        />

        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        <main className={`main-content ${game.screen === 'stage-active' ? 'has-sticky-bar' : ''}`}>
          {game.screen === 'setup' && (
            <SetupScreen
              initialMode={game.mode}
              initialPlayers={game.players.length > 0 ? game.players : undefined}
              onStart={handleStartGame}
            />
          )}

          {game.screen === 'stage-active' && (
            <StageActiveScreen
              mode={game.mode}
              players={game.players}
              stages={game.stages}
              currentStageIndex={game.currentStageIndex}
              onOpenNewTurn={() => setIsTurnModalOpen(true)}
              onUndoLastTurn={handleUndoLastTurn}
              onRemoveTurn={(turn, player) => setPendingDeleteTurn({ turn, player })}
              onRequestEndStage={handleRequestEndStage}
            />
          )}

          {game.screen === 'stage-end' && (
            <StageEndScreen
              mode={game.mode}
              players={game.players}
              stages={game.stages}
              currentStageIndex={game.currentStageIndex}
              onUpdateTokens={handleUpdateTokens}
              onToggleRetired={handleToggleRetired}
              onBackToTurns={() => setGame((prev) => ({ ...prev, screen: 'stage-active' }))}
              onAdvanceStage={handleAdvanceFromStageEnd}
            />
          )}

          {game.screen === 'results' && (
            <RallyResultsScreen
              mode={game.mode}
              players={game.players}
              stages={game.stages}
              onBackToLastStage={() => setGame((prev) => ({ ...prev, screen: 'stage-end' }))}
              onRematch={handleRematch}
              onNewSetup={() => {
                clearGameState();
                setGame((prev) => ({
                  ...createInitialGameState(),
                  mode: prev.mode,
                  players: prev.players,
                }));
              }}
            />
          )}
        </main>
      </div>

      {isTurnModalOpen && (
        <NewTurnModal
          players={game.players}
          stage={currentStage}
          suggestedPlayerId={suggestedPlayerId}
          onSave={handleSaveTurn}
          onClose={() => setIsTurnModalOpen(false)}
        />
      )}

      {isHelpOpen && <PriorityHelpModal onClose={() => setIsHelpOpen(false)} />}

      {showResetConfirm && (
        <ConfirmModal
          title={t('app.confirmNewGameTitle')}
          body={t('app.confirmNewGameBody')}
          onConfirm={handleResetToSetup}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}

      {showEmptyStageConfirm && (
        <ConfirmModal
          title={t('stage.emptyStageConfirmTitle')}
          body={t('stage.emptyStageConfirmBody')}
          onConfirm={() => {
            setShowEmptyStageConfirm(false);
            setGame((prev) => ({ ...prev, screen: 'stage-end' }));
          }}
          onCancel={() => setShowEmptyStageConfirm(false)}
        />
      )}

      {pendingDeleteTurn && (
        <ConfirmModal
          title={t('stage.undoLast')}
          body={t('stage.removeTurnConfirm', {
            gear: pendingDeleteTurn.turn.gear,
            seconds: GEAR_TIMES[pendingDeleteTurn.turn.gear],
            name: pendingDeleteTurn.player.name,
          })}
          onConfirm={confirmDeleteTurn}
          onCancel={() => setPendingDeleteTurn(null)}
        />
      )}
    </>
  );
}
