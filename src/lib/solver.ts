type Operator = "+" | "-" | "*" | "/";

const OPERATORS: Operator[] = ["+", "-", "*", "/"];

function applyOp(a: number, b: number, op: Operator): number | null {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) return null;
      return a / b;
  }
}

function permutations<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr];
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const perm of permutations(rest)) {
      result.push([arr[i], ...perm]);
    }
  }
  return result;
}

/**
 * Check if 4 numbers can produce the target using +, -, *, /
 * Tries all permutations, operator combinations, and parenthesizations.
 * Returns the first valid expression string found, or null.
 */
export function solve(numbers: number[], target: number): string | null {
  const perms = permutations(numbers);

  for (const [a, b, c, d] of perms) {
    for (const op1 of OPERATORS) {
      for (const op2 of OPERATORS) {
        for (const op3 of OPERATORS) {
          // Parenthesization 1: ((a op1 b) op2 c) op3 d
          let r1 = applyOp(a, b, op1);
          if (r1 !== null) {
            let r2 = applyOp(r1, c, op2);
            if (r2 !== null) {
              let r3 = applyOp(r2, d, op3);
              if (r3 !== null && Math.abs(r3 - target) < 1e-9) {
                return `((${a} ${op1} ${b}) ${op2} ${c}) ${op3} ${d}`;
              }
            }
          }

          // Parenthesization 2: (a op1 (b op2 c)) op3 d
          r1 = applyOp(b, c, op2);
          if (r1 !== null) {
            let r2 = applyOp(a, r1, op1);
            if (r2 !== null) {
              let r3 = applyOp(r2, d, op3);
              if (r3 !== null && Math.abs(r3 - target) < 1e-9) {
                return `(${a} ${op1} (${b} ${op2} ${c})) ${op3} ${d}`;
              }
            }
          }

          // Parenthesization 3: (a op1 b) op2 (c op3 d)
          r1 = applyOp(a, b, op1);
          if (r1 !== null) {
            let r2 = applyOp(c, d, op3);
            if (r2 !== null) {
              let r3 = applyOp(r1, r2, op2);
              if (r3 !== null && Math.abs(r3 - target) < 1e-9) {
                return `(${a} ${op1} ${b}) ${op2} (${c} ${op3} ${d})`;
              }
            }
          }

          // Parenthesization 4: a op1 ((b op2 c) op3 d)
          r1 = applyOp(b, c, op2);
          if (r1 !== null) {
            let r2 = applyOp(r1, d, op3);
            if (r2 !== null) {
              let r3 = applyOp(a, r2, op1);
              if (r3 !== null && Math.abs(r3 - target) < 1e-9) {
                return `${a} ${op1} ((${b} ${op2} ${c}) ${op3} ${d})`;
              }
            }
          }

          // Parenthesization 5: a op1 (b op2 (c op3 d))
          r1 = applyOp(c, d, op3);
          if (r1 !== null) {
            let r2 = applyOp(b, r1, op2);
            if (r2 !== null) {
              let r3 = applyOp(a, r2, op1);
              if (r3 !== null && Math.abs(r3 - target) < 1e-9) {
                return `${a} ${op1} (${b} ${op2} (${c} ${op3} ${d}))`;
              }
            }
          }
        }
      }
    }
  }

  return null;
}

/**
 * Check if a set of numbers can reach the target.
 */
export function isSolvable(numbers: number[], target: number): boolean {
  return solve(numbers, target) !== null;
}

/**
 * Evaluate a mathematical expression string safely.
 * Only allows numbers, +, -, *, /, (, ), and whitespace.
 */
export function evaluateExpression(expr: string): number | null {
  // Sanitize: only allow safe characters
  if (!/^[\d+\-*/().\s]+$/.test(expr)) {
    return null;
  }

  try {
    // Use Function constructor for safe eval of math expressions
    const result = new Function(`return (${expr})`)();
    if (typeof result !== "number" || !isFinite(result)) {
      return null;
    }
    return result;
  } catch {
    return null;
  }
}

/**
 * Validate that a player's expression:
 * 1. Uses exactly the given card values (each once)
 * 2. Evaluates to the target
 */
export function validateSubmission(
  expression: string,
  cardValues: number[],
  target: number
): { valid: boolean; error?: string } {
  // Extract all numbers from the expression
  const numbersInExpr = expression.match(/\d+/g);
  if (!numbersInExpr) {
    return { valid: false, error: "No numbers found in expression" };
  }

  const usedNumbers = numbersInExpr.map(Number);
  const sortedUsed = [...usedNumbers].sort((a, b) => a - b);
  const sortedCards = [...cardValues].sort((a, b) => a - b);

  if (sortedUsed.length !== sortedCards.length) {
    return {
      valid: false,
      error: "Must use exactly all card values",
    };
  }

  for (let i = 0; i < sortedUsed.length; i++) {
    if (sortedUsed[i] !== sortedCards[i]) {
      return {
        valid: false,
        error: "Must use exactly the card values given",
      };
    }
  }

  const result = evaluateExpression(expression);
  if (result === null) {
    return { valid: false, error: "Invalid expression" };
  }

  if (Math.abs(result - target) > 1e-9) {
    return {
      valid: false,
      error: `Expression equals ${result}, not ${target}`,
    };
  }

  return { valid: true };
}
