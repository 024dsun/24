"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getSocket, disconnectSocket } from "@/lib/socket";
import HeartParticles from "@/components/HeartParticles";
import Lobby from "@/components/Lobby";
import WaitingRoom from "@/components/WaitingRoom";
import Scoreboard from "@/components/Scoreboard";
import ExpressionBuilder from "@/components/ExpressionBuilder";
import Timer from "@/components/Timer";
import GameResult from "@/components/GameResult";
import type { Socket } from "socket.io-client";
import type { Card } from "@/lib/deck";

interface Player {
  id: string;
  name: string;
  score: number;
}

interface RoundData {
  cards: Card[];
  target: number;
  startTime: number;
  elapsedMs: number;
  winnerId: string | null;
  winnerExpression: string | null;
  completed: boolean;
}

interface GameState {
  roomId: string;
  players: Player[];
  target: number;
  totalRounds: number;
  currentRoundIndex: number;
  state: "waiting" | "playing" | "round_end" | "game_over";
  roundTimeLimit: number;
  currentRound: RoundData | null;
}

type ViewState = "lobby" | "waiting" | "playing" | "round_result" | "game_over";

export default function GamePage() {
  const [viewState, setViewState] = useState<ViewState>("lobby");
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [roundResult, setRoundResult] = useState<{
    type: "round_win" | "round_timeout";
    winnerId: string | null;
    winnerName: string | null;
    winnerExpression: string | null;
    solution?: string | null;
  } | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    socket.on("connect", () => {
      setPlayerId(socket.id ?? null);
    });
    if (socket.connected) {
      setPlayerId(socket.id ?? null);
    }

    socket.on("player_joined", (state: GameState) => {
      setGameState(state);
    });

    socket.on("player_left", (state: GameState) => {
      setGameState(state);
      if (state.state === "waiting") {
        setViewState("waiting");
      }
    });

    socket.on("round_started", (state: GameState) => {
      setGameState(state);
      setViewState("playing");
      setSubmitError(null);
      setRoundResult(null);
    });

    socket.on("round_won", (data: {
      winnerId: string;
      winnerName: string;
      expression: string;
      gameState: GameState;
    }) => {
      setGameState(data.gameState);
      setRoundResult({
        type: "round_win",
        winnerId: data.winnerId,
        winnerName: data.winnerName,
        winnerExpression: data.expression,
      });
      setViewState("round_result");
    });

    socket.on("round_timeout", (data: { gameState: GameState; solution: string | null }) => {
      setGameState(data.gameState);
      setRoundResult({
        type: "round_timeout",
        winnerId: null,
        winnerName: null,
        winnerExpression: null,
        solution: data.solution,
      });
      setViewState("round_result");
    });

    socket.on("game_over", (state: GameState) => {
      setGameState(state);
      setViewState("game_over");
    });

    socket.on("game_reset", (state: GameState) => {
      setGameState(state);
      setViewState("waiting");
      setRoundResult(null);
    });

    return () => {
      socket.off("connect");
      socket.off("player_joined");
      socket.off("player_left");
      socket.off("round_started");
      socket.off("round_won");
      socket.off("round_timeout");
      socket.off("game_over");
      socket.off("game_reset");
    };
  }, []);

  const handleCreateRoom = useCallback(
    (playerName: string, target: number, totalRounds: number, roundTimeLimit: number) => {
      const socket = socketRef.current;
      if (!socket) return;

      setError(null);
      socket.emit(
        "create_room",
        { playerName, target, totalRounds, roundTimeLimit },
        (response: { success: boolean; roomId?: string; gameState?: GameState; error?: string }) => {
          if (response.success && response.gameState) {
            setGameState(response.gameState);
            setIsHost(true);
            setViewState("waiting");
          } else {
            setError(response.error || "Failed to create room");
          }
        }
      );
    },
    []
  );

  const handleJoinRoom = useCallback((roomId: string, playerName: string) => {
    const socket = socketRef.current;
    if (!socket) return;

    setError(null);
    socket.emit(
      "join_room",
      { roomId, playerName },
      (response: { success: boolean; gameState?: GameState; error?: string }) => {
        if (response.success && response.gameState) {
          setGameState(response.gameState);
          setIsHost(false);
          setViewState("waiting");
        } else {
          setError(response.error || "Failed to join room");
        }
      }
    );
  }, []);

  const handleStartGame = useCallback(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.emit(
      "start_game",
      {},
      (response: { success: boolean; gameState?: GameState; error?: string }) => {
        if (response.success && response.gameState) {
          setGameState(response.gameState);
          setViewState("playing");
        } else {
          setError(response.error || "Failed to start game");
        }
      }
    );
  }, []);

  const handleSoloPlay = useCallback(
    (playerName: string, target: number, totalRounds: number, roundTimeLimit: number) => {
      const socket = socketRef.current;
      if (!socket) return;

      setError(null);
      socket.emit(
        "create_room",
        { playerName, target, totalRounds, roundTimeLimit },
        (response: { success: boolean; roomId?: string; gameState?: GameState; error?: string }) => {
          if (response.success && response.gameState) {
            setGameState(response.gameState);
            setIsHost(true);
            // Immediately start solo game
            socket.emit(
              "start_game",
              { solo: true },
              (startResponse: { success: boolean; gameState?: GameState; error?: string }) => {
                if (startResponse.success && startResponse.gameState) {
                  setGameState(startResponse.gameState);
                  setViewState("playing");
                } else {
                  setError(startResponse.error || "Failed to start solo game");
                }
              }
            );
          } else {
            setError(response.error || "Failed to create room");
          }
        }
      );
    },
    []
  );

  const handleSubmitAnswer = useCallback((expression: string) => {
    const socket = socketRef.current;
    if (!socket) return;

    setSubmitError(null);
    socket.emit(
      "submit_answer",
      { expression },
      (response: { success: boolean; error?: string }) => {
        if (!response.success) {
          setSubmitError(response.error || "Invalid answer");
        }
      }
    );
  }, []);

  const handleNextRound = useCallback(() => {
    const socket = socketRef.current;
    if (!socket || !gameState) return;

    if (gameState.currentRoundIndex >= gameState.totalRounds - 1) {
      setViewState("game_over");
      return;
    }

    socket.emit("next_round", {}, () => {});
  }, [gameState]);

  const handlePlayAgain = useCallback(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.emit("play_again", {}, () => {});
  }, []);

  const handleBackToLobby = useCallback(() => {
    disconnectSocket();
    socketRef.current = null;
    setGameState(null);
    setViewState("lobby");
    setError(null);
    setSubmitError(null);
    setRoundResult(null);
    setIsHost(false);
    setPlayerId(null);
    // Reconnect for next use
    setTimeout(() => {
      const s = getSocket();
      socketRef.current = s;
      s.on("connect", () => setPlayerId(s.id ?? null));
    }, 100);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-rose-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <HeartParticles />

      {viewState === "lobby" && (
        <Lobby
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onSoloPlay={handleSoloPlay}
          error={error}
        />
      )}

      {viewState === "waiting" && gameState && (
        <WaitingRoom
          roomId={gameState.roomId}
          playerCount={gameState.players.length}
          isHost={isHost}
          onStartGame={handleStartGame}
        />
      )}

      {viewState === "playing" && gameState && gameState.currentRound && (
        <div className="relative z-10 w-full max-w-2xl mx-auto space-y-6">
          {/* Scoreboard */}
          <Scoreboard
            players={gameState.players}
            currentPlayerId={playerId}
            currentRound={gameState.currentRoundIndex}
            totalRounds={gameState.totalRounds}
            target={gameState.target}
          />

          {/* Timer */}
          <div className="flex justify-center">
            <Timer
              serverElapsedMs={gameState.currentRound.elapsedMs}
              timeLimit={gameState.roundTimeLimit}
            />
          </div>

          {/* Target display */}
          <div className="text-center">
            <span className="text-rose-300/60 text-sm">Make it equal</span>
            <div className="text-5xl sm:text-6xl font-extrabold bg-gradient-to-r from-rose-400 to-pink-500 bg-clip-text text-transparent">
              {gameState.target}
            </div>
          </div>

          {/* Expression builder with cards */}
          <ExpressionBuilder
            cards={gameState.currentRound.cards}
            onSubmit={handleSubmitAnswer}
            disabled={gameState.currentRound.completed}
            error={submitError}
          />
        </div>
      )}

      {/* Round result overlay */}
      {viewState === "round_result" && roundResult && gameState && (
        <GameResult
          type={roundResult.type}
          winnerId={roundResult.winnerId}
          winnerName={roundResult.winnerName}
          winnerExpression={roundResult.winnerExpression}
          solution={roundResult.solution}
          currentPlayerId={playerId}
          players={gameState.players}
          onNextRound={handleNextRound}
        />
      )}

      {/* Game over overlay */}
      {viewState === "game_over" && gameState && (
        <GameResult
          type="game_over"
          winnerId={null}
          winnerName={null}
          winnerExpression={null}
          currentPlayerId={playerId}
          players={gameState.players}
          onPlayAgain={handlePlayAgain}
          onBackToLobby={handleBackToLobby}
        />
      )}
    </div>
  );
}
