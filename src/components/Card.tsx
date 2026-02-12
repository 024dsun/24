"use client";

import { motion } from "framer-motion";
import { Card as CardType, SUIT_SYMBOLS, SUIT_COLORS } from "@/lib/deck";

interface CardProps {
  card: CardType;
  selected?: boolean;
  onClick?: () => void;
  index?: number;
  disabled?: boolean;
}

export default function PokerCard({
  card,
  selected = false,
  onClick,
  index = 0,
  disabled = false,
}: CardProps) {
  const symbol = SUIT_SYMBOLS[card.suit];
  const color = SUIT_COLORS[card.suit];
  const isRed = card.suit === "hearts" || card.suit === "diamonds";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateY: 180 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={!disabled ? { y: -8, scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={`
        relative w-[100px] h-[140px] sm:w-[120px] sm:h-[168px] rounded-xl cursor-pointer select-none
        transition-all duration-200
        ${
          selected
            ? "ring-4 ring-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.5)]"
            : "shadow-lg hover:shadow-xl"
        }
        ${disabled ? "opacity-60 cursor-not-allowed" : ""}
      `}
      style={{ perspective: "1000px" }}
    >
      {/* Card face */}
      <div
        className={`
          absolute inset-0 rounded-xl border-2 flex flex-col justify-between p-2 sm:p-3
          bg-gradient-to-br from-white via-white to-rose-50
          ${selected ? "border-rose-400" : "border-gray-200"}
        `}
      >
        {/* Top left rank + suit */}
        <div className="flex flex-col items-start leading-none">
          <span
            className="text-lg sm:text-xl font-bold"
            style={{ color }}
          >
            {card.rank}
          </span>
          <span className="text-base sm:text-lg" style={{ color }}>
            {symbol}
          </span>
        </div>

        {/* Center suit - large */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={`text-4xl sm:text-5xl ${isRed ? "drop-shadow-[0_0_8px_rgba(225,29,72,0.3)]" : ""}`}
            style={{ color }}
          >
            {symbol}
          </span>
        </div>

        {/* Bottom right rank + suit (inverted) */}
        <div className="flex flex-col items-end leading-none rotate-180">
          <span
            className="text-lg sm:text-xl font-bold"
            style={{ color }}
          >
            {card.rank}
          </span>
          <span className="text-base sm:text-lg" style={{ color }}>
            {symbol}
          </span>
        </div>

        {/* Valentine's accent - subtle heart watermark */}
        {isRed && (
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
            <span className="text-[80px] sm:text-[100px]">♥</span>
          </div>
        )}
      </div>

      {/* Card value badge */}
      <div
        className={`
          absolute -bottom-2 left-1/2 -translate-x-1/2 
          px-2 py-0.5 rounded-full text-xs font-bold
          ${selected ? "bg-rose-500 text-white" : "bg-gray-800 text-white"}
          shadow-md
        `}
      >
        {card.value}
      </div>
    </motion.div>
  );
}
