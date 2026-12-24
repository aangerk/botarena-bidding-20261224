/*
 * Deterministic BotArena bidding strategy (short note).
 *
 * A duel has 30 orders (size 1-5, ceiling 8-28), 24 starting capacity,
 * and cost 3 points per capacity unit. For each moment
 * "order size ceiling capacity seat" this program answers "pass" or one
 * integer bid. It passes exactly when no valid bid exists: the order is
 * larger than the capacity left, or the ceiling is not above the cost
 * 3*size (so the cheapest legal bid, 3*size+1, would exceed it).
 *
 * Otherwise it bids inside [3*size+1, ceiling], at a deterministic
 * fraction of that room driven by concrete scarcity numbers:
 *   remaining orders  R = 31 - order            (30 down to 1)
 *   expected demand   D = 3 * R                 (mean size is 3)
 *   scarcity          S = 1 - min(capacity/D, 1)
 *   fraction          F = 0.15 + 0.55*S         (0.15 abundant .. 0.70 scarce)
 * Seat 2 must undercut to win a tie, so F -= 0.08 there; seat 1 wins
 * ties, so F += 0.03. Large orders (size >= 4) spend scarce capacity
 * faster, F += 0.05; size 1 orders are cheap to fill, F -= 0.03.
 * In the endgame (orders 26-30) unused capacity is worthless, so F is
 * cut by up to 0.10 to convert what is left. F is clamped to
 * [0.02, 0.85] and bid = lo + floor(F * (ceiling - lo)), always an
 * integer strictly above cost and at or below the ceiling.
 * No randomness, no clock, no state between lines: the same input
 * always produces byte-identical output.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function decide(order: number, size: number, ceiling: number, capacity: number, seat: number): string {
  const lo = 3 * size + 1; // cheapest bid strictly above cost
  if (size > capacity || lo > ceiling) return "pass";
  const remaining = 31 - order;
  const demand = 3 * remaining;
  const scarcity = 1 - Math.min(capacity / demand, 1);
  let f = 0.15 + 0.55 * scarcity;
  f += seat === 2 ? -0.08 : 0.03;
  if (size >= 4) f += 0.05;
  else if (size === 1) f -= 0.03;
  if (order >= 26) f -= 0.02 * (order - 25);
  f = Math.max(0.02, Math.min(0.85, f));
  const bid = lo + Math.floor(f * (ceiling - lo));
  return String(Math.max(lo, Math.min(ceiling, bid)));
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputFiles = readdirSync(inputDir).filter((n) => n.endsWith(".in"));
if (inputFiles.length !== 1) throw new Error(`expected exactly one .in file, got ${inputFiles.length}`);
const inputName = inputFiles[0];
const text = readFileSync(join(inputDir, inputName), "utf8");
const lines = text.split("\n").filter((l) => l.trim().length > 0);
const n = Number(lines[0].trim());
const answers: string[] = [];
for (let i = 1; i <= n; i++) {
  const parts = (lines[i] ?? "").trim().split(/\s+/).map(Number);
  // A malformed/short line has no provably valid bid, so pass on it
  // rather than crash and lose the whole test.
  answers.push(parts.length === 5 && parts.every(Number.isFinite)
    ? decide(parts[0], parts[1], parts[2], parts[3], parts[4])
    : "pass");
}
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputName.replace(/\.in$/, ".out")), answers.join("\n") + "\n");
