"use client";

import { motion } from "framer-motion";

interface Player {
  id: string;
  name: string;
  score: number;
}

interface ScoreboardProps {
  players: Player[];
  currentPlayerId: string | null;
  currentRound: number;
  totalRounds: number;
  target: number;
}

export default function Scoreboard({
  players,
  currentPlayerId,
  currentRound,
  totalRounds,
  target,
}: ScoreboardProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 w-full max-w-lg mx-auto">
      {/* Player 1 */}
      {players[0] && (
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={`
            flex items-center gap-3 px-4 py-2 rounded-xl
            ${players[0].id === currentPlayerId ? "bg-rose-500/20 border border-rose-400/30" : "bg-white/5 border border-white/10"}
          `}
        >
          <div className="text-left">
            <div className="text-sm text-rose-300 font-medium truncate max-w-[100px]">
              {players[0].name}
              {players[0].id === currentPlayerId && " (You)"}
            </div>
            <div className="text-2xl font-bold text-white">{players[0].score}</div>
          </div>
        </motion.div>
      )}

      {/* Center info */}
      <div className="text-center">
        <div className="text-rose-400 text-xs font-medium uppercase tracking-wider">
          Round {currentRound + 1} / {totalRounds}
        </div>
        <div className="text-white/60 text-xs mt-0.5">
          Target: <span className="text-rose-300 font-bold">{target}</span>
        </div>
      </div>

      {/* Player 2 */}
      {players[1] && (
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={`
            flex items-center gap-3 px-4 py-2 rounded-xl
            ${players[1].id === currentPlayerId ? "bg-rose-500/20 border border-rose-400/30" : "bg-white/5 border border-white/10"}
          `}
        >
          <div className="text-right">
            <div className="text-sm text-rose-300 font-medium truncate max-w-[100px]">
              {players[1].name}
              {players[1].id === currentPlayerId && " (You)"}
            </div>
            <div className="text-2xl font-bold text-white">{players[1].score}</div>
          </div>
        </motion.div>
      )}

      {/* Waiting for player 2 placeholder */}
      {players.length < 2 && (
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10 border-dashed"
        >
          <div className="text-right">
            <div className="text-sm text-white/30 font-medium">Waiting...</div>
            <div className="text-2xl font-bold text-white/20">0</div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
