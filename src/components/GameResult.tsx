"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

interface Player {
  id: string;
  name: string;
  score: number;
}

interface GameResultProps {
  type: "round_win" | "round_timeout" | "game_over";
  winnerId: string | null;
  winnerName: string | null;
  winnerExpression: string | null;
  solution?: string | null;
  currentPlayerId: string | null;
  players: Player[];
  onNextRound?: () => void;
  onPlayAgain?: () => void;
  onBackToLobby?: () => void;
}

const LOVE_MESSAGES = [
  "Love conquers all! ♥",
  "You stole my heart... and the round!",
  "Cupid's arrow strikes true!",
  "Math + Love = Victory!",
  "A match made in heaven!",
  "You've got the magic touch!",
  "Sweeter than chocolate!",
];

export default function GameResult({
  type,
  winnerId,
  winnerName,
  winnerExpression,
  solution,
  currentPlayerId,
  players,
  onNextRound,
  onPlayAgain,
  onBackToLobby,
}: GameResultProps) {
  const isWinner = winnerId === currentPlayerId;
  const loveMessage = useMemo(
    () => LOVE_MESSAGES[Math.floor(Math.random() * LOVE_MESSAGES.length)],
    [winnerId]
  );

  // Determine game winner for game_over
  const gameWinner = type === "game_over"
    ? players.reduce((a, b) => (a.score > b.score ? a : b), players[0])
    : null;
  const isTie = type === "game_over" && players.length === 2 && players[0].score === players[1].score;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 15 }}
        className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 rounded-2xl p-6 sm:p-8 max-w-sm w-full border border-rose-400/20 shadow-2xl text-center"
      >
        {type === "round_win" && (
          <>
            {/* Floating hearts */}
            <div className="relative">
              {[...Array(5)].map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute text-rose-400 text-lg"
                  style={{ left: `${20 + i * 15}%` }}
                  initial={{ y: 0, opacity: 1 }}
                  animate={{ y: -60, opacity: 0 }}
                  transition={{ duration: 1.5, delay: i * 0.2, repeat: Infinity }}
                >
                  ♥
                </motion.span>
              ))}
            </div>

            <div className="text-4xl mb-3 mt-6">
              {isWinner ? "🎉" : "😔"}
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {isWinner ? "You Won!" : `${winnerName} Won!`}
            </h2>
            <p className="text-rose-300 text-sm mb-4">{loveMessage}</p>

            {winnerExpression && (
              <div className="bg-white/10 rounded-xl p-3 mb-4">
                <p className="text-white/60 text-xs mb-1">Winning Expression</p>
                <p className="text-white font-mono text-lg">{winnerExpression}</p>
              </div>
            )}

            {onNextRound && (
              <button
                onClick={onNextRound}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg"
              >
                Next Round →
              </button>
            )}
          </>
        )}

        {type === "round_timeout" && (
          <>
            <div className="text-4xl mb-3">⏰</div>
            <h2 className="text-2xl font-bold text-white mb-2">Time&apos;s Up!</h2>
            <p className="text-rose-300 text-sm mb-4">
              No one solved it in time.
            </p>

            {solution && (
              <div className="bg-white/10 rounded-xl p-3 mb-4">
                <p className="text-white/60 text-xs mb-1">One possible solution</p>
                <p className="text-white font-mono text-lg">{solution}</p>
              </div>
            )}

            {onNextRound && (
              <button
                onClick={onNextRound}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg"
              >
                Next Round →
              </button>
            )}
          </>
        )}

        {type === "game_over" && (
          <>
            <div className="text-5xl mb-3">👑</div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {isTie ? "It's a Tie!" : `${gameWinner?.name} Wins!`}
            </h2>
            <p className="text-rose-300 text-sm mb-4">
              {isTie ? "A perfect match! ♥" : "What a game! ♥"}
            </p>

            {/* Final scores */}
            <div className="bg-white/10 rounded-xl p-4 mb-4 space-y-2">
              {players.map((p) => (
                <div key={p.id} className="flex justify-between items-center">
                  <span className="text-rose-200 font-medium">
                    {p.name}
                    {p.id === currentPlayerId && " (You)"}
                  </span>
                  <span className="text-white font-bold text-xl">{p.score}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {onPlayAgain && (
                <button
                  onClick={onPlayAgain}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg"
                >
                  Play Again ♥
                </button>
              )}
              {onBackToLobby && (
                <button
                  onClick={onBackToLobby}
                  className="w-full py-3 rounded-xl bg-white/10 border border-rose-300/20 text-rose-200 font-medium hover:bg-white/20 transition-all"
                >
                  Back to Lobby
                </button>
              )}
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
