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

  useEffect(() => {
    if (!canvasRef.current) return;

    // Instantiate Vanilla JS Game Engine
    const engine = new GameEngine(canvasRef.current, {
      onScoreChange,
      onLivesChange,
      onGameOver
    });

    engineRef.current = engine;

    // Start playing if state is active on mount
    if (gameState === 'PLAYING') {
      engine.start();
    }

    // Cleanup on unmount
    return () => {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
    };
  }, [onScoreChange, onLivesChange, onGameOver]);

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
