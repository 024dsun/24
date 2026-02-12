"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card as CardType } from "@/lib/deck";
import PokerCard from "./Card";

interface ExpressionBuilderProps {
  cards: CardType[];
  onSubmit: (expression: string) => void;
  disabled: boolean;
  error: string | null;
}

type Token = {
  type: "number" | "operator" | "paren";
  value: string;
  cardIndex?: number;
};

const OPERATORS = ["+", "−", "×", "÷"];
const OPERATOR_MAP: Record<string, string> = {
  "+": "+",
  "−": "-",
  "×": "*",
  "÷": "/",
};

export default function ExpressionBuilder({
  cards,
  onSubmit,
  disabled,
  error,
}: ExpressionBuilderProps) {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [usedCards, setUsedCards] = useState<Set<number>>(new Set());

  // Reset state when cards change (new round)
  useEffect(() => {
    setTokens([]);
    setUsedCards(new Set());
  }, [cards]);

  const addCard = (index: number) => {
    if (usedCards.has(index) || disabled) return;
    setTokens([...tokens, { type: "number", value: String(cards[index].value), cardIndex: index }]);
    setUsedCards(new Set([...usedCards, index]));
  };

  const addOperator = (op: string) => {
    if (disabled) return;
    setTokens([...tokens, { type: "operator", value: op }]);
  };

  const addParen = (paren: string) => {
    if (disabled) return;
    setTokens([...tokens, { type: "paren", value: paren }]);
  };

  const removeLast = () => {
    if (tokens.length === 0) return;
    const last = tokens[tokens.length - 1];
    if (last.type === "number" && last.cardIndex !== undefined) {
      const newUsed = new Set(usedCards);
      newUsed.delete(last.cardIndex);
      setUsedCards(newUsed);
    }
    setTokens(tokens.slice(0, -1));
  };

  const clearAll = () => {
    setTokens([]);
    setUsedCards(new Set());
  };

  const handleSubmit = () => {
    if (disabled || usedCards.size !== 4) return;
    // Convert display tokens to math expression
    const expr = tokens
      .map((t) => {
        if (t.type === "operator") return OPERATOR_MAP[t.value] || t.value;
        return t.value;
      })
      .join(" ");
    onSubmit(expr);
  };

  const displayExpr = tokens.map((t) => t.value).join(" ") || "Build your expression...";

  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      {/* Cards */}
      <div className="flex justify-center gap-3 sm:gap-4 flex-wrap">
        {cards.map((card, i) => (
          <PokerCard
            key={i}
            card={card}
            index={i}
            selected={usedCards.has(i)}
            onClick={() => addCard(i)}
            disabled={usedCards.has(i) || disabled}
          />
        ))}
      </div>

      {/* Expression display */}
      <motion.div
        layout
        className="bg-white/10 backdrop-blur rounded-xl p-4 min-h-[60px] flex items-center justify-center border border-rose-300/20"
      >
        <AnimatePresence mode="popLayout">
          {tokens.length > 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-1">
              {tokens.map((token, i) => (
                <motion.span
                  key={`${i}-${token.value}`}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className={`
                    text-xl sm:text-2xl font-mono font-bold
                    ${token.type === "number" ? "text-white" : ""}
                    ${token.type === "operator" ? "text-rose-400" : ""}
                    ${token.type === "paren" ? "text-pink-300" : ""}
                  `}
                >
                  {token.value}
                </motion.span>
              ))}
            </div>
          ) : (
            <span className="text-rose-300/50 text-sm italic">{displayExpr}</span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-center text-red-300 text-sm bg-red-500/10 rounded-lg py-2 px-3 border border-red-400/20"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Operator buttons */}
      <div className="flex justify-center gap-2 flex-wrap">
        {OPERATORS.map((op) => (
          <button
            key={op}
            onClick={() => addOperator(op)}
            disabled={disabled}
            className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xl font-bold hover:bg-rose-500/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {op}
          </button>
        ))}
        <button
          onClick={() => addParen("(")}
          disabled={disabled}
          className="w-12 h-12 rounded-xl bg-pink-500/20 border border-pink-400/30 text-pink-200 text-xl font-bold hover:bg-pink-500/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          (
        </button>
        <button
          onClick={() => addParen(")")}
          disabled={disabled}
          className="w-12 h-12 rounded-xl bg-pink-500/20 border border-pink-400/30 text-pink-200 text-xl font-bold hover:bg-pink-500/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          )
        </button>
      </div>

      {/* Action buttons */}
      <div className="flex justify-center gap-3">
        <button
          onClick={removeLast}
          disabled={disabled || tokens.length === 0}
          className="px-4 py-2 rounded-xl bg-white/10 border border-rose-300/20 text-rose-200 text-sm font-medium hover:bg-white/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Undo
        </button>
        <button
          onClick={clearAll}
          disabled={disabled || tokens.length === 0}
          className="px-4 py-2 rounded-xl bg-white/10 border border-rose-300/20 text-rose-200 text-sm font-medium hover:bg-white/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Clear
        </button>
        <button
          onClick={handleSubmit}
          disabled={disabled || usedCards.size !== 4}
          className="px-6 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
        >
          Submit ♥
        </button>
      </div>
    </div>
  );
}
