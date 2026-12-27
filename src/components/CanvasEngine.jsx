// Canvas Engine Component: mounts and binds the HTML5 Canvas node to the Game Engine

import React, { useRef, useEffect } from 'react';
import { GameEngine } from '../game/GameEngine';

export const CanvasEngine = ({
  gameState,
  onScoreChange,
  onLivesChange,
  onGameOver
}) => {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const callbacksRef = useRef({ onScoreChange, onLivesChange, onGameOver });

  // Keep the latest callbacks available without recreating the engine. The parent
  // re-renders on every score/lives change and passes new function identities.
  useEffect(() => {
    callbacksRef.current = { onScoreChange, onLivesChange, onGameOver };
  });

  useEffect(() => {
    if (!canvasRef.current) return;

    // Instantiate Vanilla JS Game Engine
    const engine = new GameEngine(canvasRef.current, {
      onScoreChange: (score) => callbacksRef.current.onScoreChange(score),
      onLivesChange: (lives) => callbacksRef.current.onLivesChange(lives),
      onGameOver: (score) => callbacksRef.current.onGameOver(score)
    });

    engineRef.current = engine;

    // Cleanup on unmount
    return () => {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
    };
  }, []);

  // Respond to React state changes (like user clicking Start/Play Again)
  useEffect(() => {
    if (gameState === 'PLAYING' && engineRef.current) {
      engineRef.current.start();
    }
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        objectFit: 'contain',
        aspectRatio: '8 / 9',
        backgroundColor: '#020205'
      }}
    />
  );
};
