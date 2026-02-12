"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface WaitingRoomProps {
  roomId: string;
  playerCount: number;
  isHost: boolean;
  onStartGame: () => void;
}

export default function WaitingRoom({
  roomId,
  playerCount,
  isHost,
  onStartGame,
}: WaitingRoomProps) {
  const canStart = playerCount >= 2;
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select text
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10 w-full max-w-md mx-auto text-center"
    >
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 sm:p-8 border border-rose-300/20 shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-2">Waiting Room</h2>
        <p className="text-rose-300 text-sm mb-6">Share the code with your partner!</p>

        {/* Room code display */}
        <div className="mb-6">
          <p className="text-rose-200/60 text-xs uppercase tracking-wider mb-2">Room Code</p>
          <button
            onClick={copyCode}
            className="inline-flex items-center gap-1 group cursor-pointer"
            title="Click to copy"
          >
            {roomId.split("").map((char, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="w-12 h-14 bg-gradient-to-br from-rose-500/30 to-pink-600/30 border border-rose-400/40 rounded-lg flex items-center justify-center text-2xl font-mono font-bold text-white group-hover:border-rose-300/60 transition-colors"
              >
                {char}
              </motion.span>
            ))}
          </button>
          <p className="text-rose-300/50 text-xs mt-2">
            {copied ? "Copied!" : "Click to copy"}
          </p>
        </div>

        {/* Player status */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-300 text-sm">You&apos;re connected</span>
          </div>

          {playerCount < 2 ? (
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="flex items-center justify-center gap-2"
            >
              <div className="w-3 h-3 rounded-full bg-rose-400/50 border border-rose-400/30" />
              <span className="text-rose-300/60 text-sm">Waiting for opponent...</span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-2"
            >
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-300 text-sm">Opponent connected!</span>
            </motion.div>
          )}
        </div>

        {/* Start button (host only) */}
        {isHost && (
          <button
            onClick={onStartGame}
            disabled={!canStart}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {canStart ? "Start Game ♥" : "Waiting for player..."}
          </button>
        )}

        {!isHost && canStart && (
          <p className="text-rose-300 text-sm animate-pulse">
            Waiting for host to start the game...
          </p>
        )}
      </div>
    </motion.div>
  );
}
