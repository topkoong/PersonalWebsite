import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ToolButton } from '../ToolButton.jsx';
import { createLedBoard } from './ledBoard.js';

const prefersLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A board of small lights that spells one word after another and follows the pointer.
 * It is decoration, so screen readers skip it. It stands still until asked for people
 * who prefer less motion, and anyone can pause it.
 */
export function LedBoard({ words }) {
  const canvas = useRef(null);
  const board = useRef(null);
  const [isPlaying, setIsPlaying] = useState(() => !prefersLessMotion());

  useEffect(() => {
    board.current = createLedBoard(canvas.current, words);
    return () => board.current.destroy();
  }, [words]);

  useEffect(() => {
    if (!isPlaying) return;
    // Rests while it is scrolled out of view.
    const observer = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? board.current.play() : board.current.pause()
    );
    observer.observe(canvas.current);
    return () => {
      observer.disconnect();
      board.current.pause();
    };
  }, [isPlaying, words]);

  return (
    <div className="board">
      <canvas
        ref={canvas}
        aria-hidden="true"
        onPointerMove={({ nativeEvent }) => board.current.pointAt(nativeEvent.offsetX, nativeEvent.offsetY)}
        onPointerLeave={() => board.current.pointAt(-Infinity, -Infinity)}
      />
      <ToolButton
        label={isPlaying ? 'Pause animation' : 'Play animation'}
        Icon={isPlaying ? Pause : Play}
        onClick={() => setIsPlaying(!isPlaying)}
      />
    </div>
  );
}
