import { Card, drawCards } from "./deck";
import { isSolvable, validateSubmission } from "./solver";

export interface Player {
  id: string;
  name: string;
  score: number;
  ready: boolean;
}

export interface Round {
  cards: Card[];
  target: number;
  startTime: number;
  winnerId: string | null;
  winnerExpression: string | null;
  completed: boolean;
}

export interface GameRoom {
  id: string;
  players: Map<string, Player>;
  target: number;
  totalRounds: number;
  currentRoundIndex: number;
  rounds: Round[];
  state: "waiting" | "playing" | "round_end" | "game_over";
  roundTimeLimit: number; // seconds, 0 = no limit
}

export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function createRoom(
  roomId: string,
  target: number = 24,
  totalRounds: number = 5,
  roundTimeLimit: number = 60
): GameRoom {
  return {
    id: roomId,
    players: new Map(),
    target,
    totalRounds,
    currentRoundIndex: -1,
    rounds: [],
    state: "waiting",
    roundTimeLimit,
  };
}

export function addPlayer(room: GameRoom, playerId: string, name: string): Player | null {
  if (room.players.size >= 2) return null;
  if (room.state !== "waiting") return null;

  const player: Player = {
    id: playerId,
    name,
    score: 0,
    ready: false,
  };

  room.players.set(playerId, player);
  return player;
}

export function removePlayer(room: GameRoom, playerId: string): boolean {
  return room.players.delete(playerId);
}

/**
 * Draw 4 solvable cards for the given target.
 * Retries up to maxAttempts times to find a solvable combination.
 */
export function dealSolvableCards(target: number, maxAttempts: number = 1000): Card[] | null {
  for (let i = 0; i < maxAttempts; i++) {
    const cards = drawCards(4);
    const values = cards.map((c) => c.value);
    if (isSolvable(values, target)) {
      return cards;
    }
  }
  return null;
}

export function startNewRound(room: GameRoom): Round | null {
  if (room.currentRoundIndex >= room.totalRounds - 1) {
    room.state = "game_over";
    return null;
  }

  const cards = dealSolvableCards(room.target);
  if (!cards) return null;

  const round: Round = {
    cards,
    target: room.target,
    startTime: Date.now(),
    winnerId: null,
    winnerExpression: null,
    completed: false,
  };

  room.rounds.push(round);
  room.currentRoundIndex++;
  room.state = "playing";

  return round;
}

export function submitAnswer(
  room: GameRoom,
  playerId: string,
  expression: string
): { success: boolean; error?: string } {
  if (room.state !== "playing") {
    return { success: false, error: "Game is not in playing state" };
  }

  const round = room.rounds[room.currentRoundIndex];
  if (!round || round.completed) {
    return { success: false, error: "Round already completed" };
  }

  const cardValues = round.cards.map((c) => c.value);
  const validation = validateSubmission(expression, cardValues, room.target);

  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  // First correct answer wins
  round.winnerId = playerId;
  round.winnerExpression = expression;
  round.completed = true;
  room.state = "round_end";

  const player = room.players.get(playerId);
  if (player) {
    player.score++;
  }

  return { success: true };
}

export function getGameState(room: GameRoom) {
  const players = Array.from(room.players.values());
  const currentRound = room.rounds[room.currentRoundIndex] || null;

  return {
    roomId: room.id,
    players,
    target: room.target,
    totalRounds: room.totalRounds,
    currentRoundIndex: room.currentRoundIndex,
    state: room.state,
    roundTimeLimit: room.roundTimeLimit,
    currentRound: currentRound
      ? {
          cards: currentRound.cards,
          target: currentRound.target,
          startTime: currentRound.startTime,
          elapsedMs: Date.now() - currentRound.startTime,
          winnerId: currentRound.winnerId,
          winnerExpression: currentRound.winnerExpression,
          completed: currentRound.completed,
        }
      : null,
  };
}
