"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useSound } from "@/components/SoundProvider";

type ReactionPhase = "idle" | "waiting" | "ready" | "result";
type Choice = "Rock" | "Paper" | "Scissors";
const memoryOrder = [0, 4, 1, 6, 2, 7, 3, 5, 5, 2, 7, 0, 4, 3, 6, 1];
const memoryFaces = ["✦", "◐", "⌘", "△", "☼", "◈", "○", "✚"];

function ticWinner(squares: string[]) {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  for (const [a, b, c] of lines) if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
  return null;
}

export function GamesClient() {
  const { play } = useSound();
  const [reactionPhase, setReactionPhase] = useState<ReactionPhase>("idle");
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const reactionStarted = useRef(0);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const memoryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [squares, setSquares] = useState<string[]>(Array(9).fill(""));
  const [turn, setTurn] = useState("X");
  const [secret, setSecret] = useState(42);
  const [guess, setGuess] = useState("");
  const [guessStatus, setGuessStatus] = useState("Pick a number from 1 to 100.");
  const [guessCount, setGuessCount] = useState(0);
  const [rpsScore, setRpsScore] = useState({ you: 0, computer: 0, draws: 0 });
  const [rpsStatus, setRpsStatus] = useState("Choose your move.");

  useEffect(() => {
    setSecret(Math.floor(Math.random() * 100) + 1);
    return () => {
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
      if (memoryTimer.current) clearTimeout(memoryTimer.current);
    };
  }, []);

  const startReaction = () => {
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
    setReactionTime(null);
    setReactionPhase("waiting");
    reactionTimer.current = setTimeout(() => setReactionPhase("ready"), 1200 + Math.random() * 2600);
  };

  const finishReaction = () => {
    if (reactionPhase === "waiting") {
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
      setReactionPhase("result");
      setReactionStatus("Too soon. Try again when the panel turns green.");
    } else if (reactionPhase === "ready") {
      const time = Math.round(performance.now() - reactionStarted.current);
      setReactionTime(time);
      setReactionPhase("result");
      setReactionStatus(`Your reaction time: ${time} ms.`);
      play("pop");
    }
  };

  const [reactionStatus, setReactionStatus] = useState("Press start, then react when the panel turns green.");
  useEffect(() => {
    if (reactionPhase === "ready") reactionStarted.current = performance.now();
  }, [reactionPhase]);

  const resetReaction = () => {
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
    setReactionPhase("idle");
    setReactionTime(null);
    setReactionStatus("Press start, then react when the panel turns green.");
  };

  const selectMemoryCard = (index: number) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(memoryOrder[index])) return;
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((count) => count + 1);
      if (memoryOrder[next[0]] === memoryOrder[next[1]]) {
        setMatched((cards) => [...cards, memoryOrder[next[0]]]);
        setFlipped([]);
        play("pop");
      } else {
        memoryTimer.current = setTimeout(() => setFlipped([]), 700);
      }
    }
  };

  const resetMemory = () => {
    if (memoryTimer.current) clearTimeout(memoryTimer.current);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const playSquare = (index: number) => {
    if (squares[index] || ticWinner(squares) || squares.every(Boolean)) return;
    setSquares((current) => current.map((square, i) => i === index ? turn : square));
    setTurn((current) => current === "X" ? "O" : "X");
    play("click");
  };

  const winner = ticWinner(squares);
  const resetTicTacToe = () => { setSquares(Array(9).fill("")); setTurn("X"); };

  const submitGuess = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number(guess);
    if (!Number.isInteger(value) || value < 1 || value > 100) {
      setGuessStatus("Enter a whole number from 1 to 100.");
      return;
    }
    setGuessCount((count) => count + 1);
    setGuessStatus(value === secret ? `You got it in ${guessCount + 1} ${guessCount === 0 ? "guess" : "guesses"}!` : value < secret ? "Too low. Try a bigger number." : "Too high. Try a smaller number.");
    play(value === secret ? "pop" : "click");
  };

  const resetGuess = () => {
    setSecret(Math.floor(Math.random() * 100) + 1);
    setGuess("");
    setGuessCount(0);
    setGuessStatus("Pick a number from 1 to 100.");
  };

  const playRps = (choice: Choice) => {
    const options: Choice[] = ["Rock", "Paper", "Scissors"];
    const computer = options[Math.floor(Math.random() * options.length)];
    if (choice === computer) {
      setRpsScore((score) => ({ ...score, draws: score.draws + 1 }));
      setRpsStatus(`${choice} meets ${computer}. It's a draw.`);
    } else if ((choice === "Rock" && computer === "Scissors") || (choice === "Paper" && computer === "Rock") || (choice === "Scissors" && computer === "Paper")) {
      setRpsScore((score) => ({ ...score, you: score.you + 1 }));
      setRpsStatus(`${choice} beats ${computer}. You win this round!`);
    } else {
      setRpsScore((score) => ({ ...score, computer: score.computer + 1 }));
      setRpsStatus(`${computer} beats ${choice}. Computer wins this round.`);
    }
    play("pop");
  };

  const resetRps = () => { setRpsScore({ you: 0, computer: 0, draws: 0 }); setRpsStatus("Choose your move."); };

  return (
    <div className="games-grid">
      <section className="game-card reaction-game">
        <div className="game-card-top"><span>01 / REACTION TIME</span><button type="button" className="game-reset" onClick={resetReaction}>Reset</button></div>
        <button type="button" className={`reaction-pad reaction-${reactionPhase}`} onClick={finishReaction} aria-label="Reaction test target">
          {reactionPhase === "waiting" ? "Wait for green…" : reactionPhase === "ready" ? "CLICK NOW" : reactionTime ? `${reactionTime} ms` : reactionPhase === "result" ? "Too soon" : "Ready when you are"}
        </button>
        <p className="game-status" aria-live="polite">{reactionStatus}</p>
        {reactionPhase !== "waiting" && reactionPhase !== "ready" && <button className="mini-action" type="button" onClick={startReaction}>Start test</button>}
      </section>

      <section className="game-card memory-game">
        <div className="game-card-top"><span>02 / MEMORY MATCH</span><button type="button" className="game-reset" onClick={resetMemory}>Reset</button></div>
        <p className="game-score">Moves <strong>{moves}</strong> <span>{matched.length}/8 pairs</span></p>
        <div className="memory-board" aria-label="Memory card matching board">
          {memoryOrder.map((face, index) => {
            const isMatched = matched.includes(face);
            const isRevealed = isMatched || flipped.includes(index);
            return <button key={`${face}-${index}`} type="button" className={`memory-card ${isRevealed ? "is-revealed" : ""} ${isMatched ? "is-matched" : ""}`} aria-label={isRevealed ? `Card ${index + 1}: ${memoryFaces[face]}` : `Reveal card ${index + 1}`} aria-pressed={isRevealed} onClick={() => selectMemoryCard(index)}>{isRevealed ? memoryFaces[face] : "?"}</button>;
          })}
        </div>
        <p className="game-status" aria-live="polite">{matched.length === 8 ? `All pairs found in ${moves} moves.` : "Find matching pairs."}</p>
      </section>

      <section className="game-card tic-game">
        <div className="game-card-top"><span>03 / TIC-TAC-TOE</span><button type="button" className="game-reset" onClick={resetTicTacToe}>Reset</button></div>
        <p className="game-status" aria-live="polite">{winner ? `${winner} wins!` : squares.every(Boolean) ? "It's a draw." : `${turn}'s turn`}</p>
        <div className="tic-board" role="group" aria-label="Tic-tac-toe board">
          {squares.map((square, index) => <button key={index} type="button" aria-label={`Square ${index + 1}${square ? `, ${square}` : ", empty"}`} disabled={Boolean(square) || Boolean(winner) || squares.every(Boolean)} onClick={() => playSquare(index)}>{square}</button>)}
        </div>
        <span className="game-footnote">Two players · take turns</span>
      </section>

      <section className="game-card guess-game">
        <div className="game-card-top"><span>04 / NUMBER GUESS</span><button type="button" className="game-reset" onClick={resetGuess}>New number</button></div>
        <p className="guess-number">?</p>
        <form className="guess-form" onSubmit={submitGuess}>
          <label htmlFor="number-guess">Your guess</label>
          <div><input id="number-guess" type="number" min="1" max="100" value={guess} onChange={(event) => setGuess(event.target.value)} /><button className="mini-action" type="submit">Guess</button></div>
        </form>
        <p className="game-status" aria-live="polite">{guessStatus}</p>
        <span className="game-footnote">Guesses: {guessCount}</span>
      </section>

      <section className="game-card rps-game">
        <div className="game-card-top"><span>05 / ROCK PAPER SCISSORS</span><button type="button" className="game-reset" onClick={resetRps}>Reset score</button></div>
        <p className="rps-score"><strong>{rpsScore.you}</strong><span>You</span><b>:</b><strong>{rpsScore.computer}</strong><span>Computer</span></p>
        <div className="rps-actions">{(["Rock", "Paper", "Scissors"] as Choice[]).map((choice) => <button type="button" key={choice} onClick={() => playRps(choice)}>{choice}</button>)}</div>
        <p className="game-status" aria-live="polite">{rpsStatus}</p>
        <span className="game-footnote">Draws: {rpsScore.draws}</span>
      </section>
    </div>
  );
}