"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface TimerProps {
  serverElapsedMs: number;
  timeLimit: number; // seconds, 0 = no limit
}

export default function Timer({ serverElapsedMs, timeLimit }: TimerProps) {
  const [localStart] = useState(() => Date.now());
  const [serverOffset] = useState(() => serverElapsedMs);
  const [elapsed, setElapsed] = useState(Math.floor(serverElapsedMs / 1000));

  useEffect(() => {
    const interval = setInterval(() => {
      const localElapsed = Date.now() - localStart;
      setElapsed(Math.floor((serverOffset + localElapsed) / 1000));
    }, 100);
    return () => clearInterval(interval);
  }, [localStart, serverOffset]);

  const remaining = timeLimit > 0 ? Math.max(0, timeLimit - elapsed) : null;
  const isUrgent = remaining !== null && remaining <= 10;
  const progress = timeLimit > 0 ? Math.max(0, 1 - elapsed / timeLimit) : 1;

  const displayTime = remaining !== null ? remaining : elapsed;
  const minutes = Math.floor(displayTime / 60);
  const seconds = displayTime % 60;

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        animate={isUrgent ? { scale: [1, 1.1, 1] } : {}}
        transition={isUrgent ? { repeat: Infinity, duration: 0.5 } : {}}
        className={`
          text-2xl sm:text-3xl font-mono font-bold tabular-nums
          ${isUrgent ? "text-red-400" : "text-rose-200"}
        `}
      >
        {minutes > 0 ? `${minutes}:${seconds.toString().padStart(2, "0")}` : `${seconds}s`}
      </motion.div>

      {timeLimit > 0 && (
        <div className="w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${isUrgent ? "bg-red-400" : "bg-rose-400"}`}
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
    </div>
  );
}
