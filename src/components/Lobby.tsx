"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface LobbyProps {
  onCreateRoom: (playerName: string, target: number, totalRounds: number, roundTimeLimit: number) => void;
  onJoinRoom: (roomId: string, playerName: string) => void;
  onSoloPlay: (playerName: string, target: number, totalRounds: number, roundTimeLimit: number) => void;
  error: string | null;
}

export default function Lobby({ onCreateRoom, onJoinRoom, onSoloPlay, error }: LobbyProps) {
  const [mode, setMode] = useState<"menu" | "create" | "join">("menu");
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [target, setTarget] = useState(24);
  const [totalRounds, setTotalRounds] = useState(5);
  const [roundTimeLimit, setRoundTimeLimit] = useState(60);

  const handleCreate = () => {
    if (!playerName.trim()) return;
    onCreateRoom(playerName.trim(), target, totalRounds, roundTimeLimit);
  };

  const handleSolo = () => {
    if (!playerName.trim()) return;
    onSoloPlay(playerName.trim(), target, totalRounds, roundTimeLimit);
  };

  const handleJoin = () => {
    if (!playerName.trim() || !roomCode.trim()) return;
    onJoinRoom(roomCode.trim().toUpperCase(), playerName.trim());
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative z-10 w-full max-w-md mx-auto"
    >
      {/* Title */}
      <div className="text-center mb-8">
        <motion.h1
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          className="text-5xl sm:text-6xl font-extrabold bg-gradient-to-r from-rose-400 via-pink-500 to-rose-600 bg-clip-text text-transparent"
        >
          Make 24
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-rose-300 mt-2 text-lg"
        >
          ♥ A Valentine&apos;s Card Challenge ♥
        </motion.p>
      </div>

      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 sm:p-8 border border-rose-300/20 shadow-2xl">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-red-500/20 border border-red-400/30 rounded-lg text-red-200 text-sm text-center"
          >
            {error}
          </motion.div>
        )}

        {mode === "menu" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <input
              type="text"
              placeholder="Enter your name..."
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-rose-300/30 text-white placeholder-rose-300/50 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition-all"
            />

            <button
              onClick={() => playerName.trim() ? setMode("create") : null}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-rose-500/25 disabled:opacity-50"
              disabled={!playerName.trim()}
            >
              Create Room
            </button>

            <button
              onClick={() => playerName.trim() ? setMode("join") : null}
              className="w-full py-3 rounded-xl bg-white/10 border border-rose-300/30 text-rose-200 font-semibold hover:bg-white/20 transition-all disabled:opacity-50"
              disabled={!playerName.trim()}
            >
              Join Room
            </button>

            <div className="relative flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-rose-300/20" />
              <span className="text-rose-300/40 text-xs">or</span>
              <div className="flex-1 h-px bg-rose-300/20" />
            </div>

            <button
              onClick={() => playerName.trim() ? setMode("create") : null}
              className="w-full py-3 rounded-xl bg-white/5 border border-rose-300/10 text-rose-300/70 font-medium hover:bg-white/10 transition-all disabled:opacity-50 text-sm"
              disabled={!playerName.trim()}
            >
              Solo Practice
            </button>
          </motion.div>
        )}

        {mode === "create" && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <button
              onClick={() => setMode("menu")}
              className="text-rose-300 text-sm hover:text-rose-200 transition-colors"
            >
              ← Back
            </button>

            <div>
              <label className="block text-rose-200 text-sm font-medium mb-1">
                Target Number
              </label>
              <input
                type="number"
                value={target}
                onChange={(e) => setTarget(Math.max(1, Math.min(999, parseInt(e.target.value) || 24)))}
                min={1}
                max={999}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-rose-300/30 text-white focus:outline-none focus:ring-2 focus:ring-rose-400 transition-all"
              />
            </div>

            <div>
              <label className="block text-rose-200 text-sm font-medium mb-1">
                Number of Rounds
              </label>
              <input
                type="number"
                value={totalRounds}
                onChange={(e) => setTotalRounds(Math.max(1, Math.min(20, parseInt(e.target.value) || 5)))}
                min={1}
                max={20}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-rose-300/30 text-white focus:outline-none focus:ring-2 focus:ring-rose-400 transition-all"
              />
            </div>

            <div>
              <label className="block text-rose-200 text-sm font-medium mb-1">
                Time Limit (seconds, 0 = no limit)
              </label>
              <input
                type="number"
                value={roundTimeLimit}
                onChange={(e) => setRoundTimeLimit(Math.max(0, Math.min(300, parseInt(e.target.value) || 0)))}
                min={0}
                max={300}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-rose-300/30 text-white focus:outline-none focus:ring-2 focus:ring-rose-400 transition-all"
              />
            </div>

            <button
              onClick={handleCreate}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-rose-500/25"
            >
              Create Game ♥
            </button>

            <button
              onClick={handleSolo}
              className="w-full py-2.5 rounded-xl bg-white/5 border border-rose-300/10 text-rose-300/70 font-medium hover:bg-white/10 transition-all text-sm"
            >
              Practice Solo Instead
            </button>
          </motion.div>
        )}

        {mode === "join" && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <button
              onClick={() => setMode("menu")}
              className="text-rose-300 text-sm hover:text-rose-200 transition-colors"
            >
              ← Back
            </button>

            <div>
              <label className="block text-rose-200 text-sm font-medium mb-1">
                Room Code
              </label>
              <input
                type="text"
                placeholder="ABCD"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={4}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-rose-300/30 text-white text-center text-2xl tracking-[0.5em] font-mono uppercase placeholder-rose-300/50 focus:outline-none focus:ring-2 focus:ring-rose-400 transition-all"
              />
            </div>

            <button
              onClick={handleJoin}
              disabled={roomCode.length < 4}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-rose-500/25 disabled:opacity-50"
            >
              Join Game ♥
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
