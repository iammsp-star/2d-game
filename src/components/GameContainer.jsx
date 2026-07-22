// Game Container: manages high-level React UI states, high scores, and menu overlays

import React, { useState, useEffect } from 'react';
import { CanvasEngine } from './CanvasEngine';
import { SoundEffects } from '../game/SoundEffects';

export const GameContainer = () => {
  const [gameState, setGameState] = useState('START'); // START, PLAYING, GAMEOVER
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [highScore, setHighScore] = useState(0);

  // Load high score from LocalStorage on mount
  useEffect(() => {
    const savedHighScore = localStorage.getItem('voidVanguard_highScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  const handleStartGame = () => {
    // Resume audio context and play UI chimes
    SoundEffects.resume();
    SoundEffects.playStartGame();
    
    setScore(0);
    setLives(3);
    setGameState('PLAYING');
  };

  const handleScoreChange = (newScore) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('voidVanguard_highScore', newScore.toString());
    }
  };

  const handleLivesChange = (newLives) => {
    setLives(newLives);
  };

  const handleGameOver = () => {
    setGameState('GAMEOVER');
  };

  // Helper to render health icons
  const renderLives = () => {
    const icons = [];
    for (let i = 0; i < 3; i++) {
      const active = i < lives;
      icons.push(
        <svg
          key={i}
          className="heart-icon"
          viewBox="0 0 24 24"
          style={{ opacity: active ? 1 : 0.2, transition: 'opacity 0.3s ease' }}
        >
          {/* Neon ship silhouette icon */}
          <path d="M12 2L2 22h8l2-4 2 4h8L12 2z" />
        </svg>
      );
    }
    return icons;
  };

  return (
    <div className="retro-container">
      {/* 1. HUD Overlay during gameplay */}
      {gameState === 'PLAYING' && (
        <div className="hud-bar arcade-font">
          <div className="hud-item">
            SCORE <span className="neon-text-cyan" style={{ fontSize: '1rem', marginLeft: '0.5rem' }}>{score}</span>
          </div>
          <div className="lives-container">
            {renderLives()}
          </div>
          <div className="hud-item">
            HI <span className="neon-text-gold" style={{ fontSize: '1rem', marginLeft: '0.5rem' }}>{highScore}</span>
          </div>
        </div>
      )}

      {/* 2. Start Screen Overlay */}
      {gameState === 'START' && (
        <div className="screen-overlay">
          <div className="glass-panel">
            <h1 className="neon-text-cyan" style={{ margin: '0 0 1rem 0', fontSize: '2.2rem' }}>
              Void Vanguard
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#a0a5cf', lineHeight: '1.6', margin: '0 0 1.5rem 0' }}>
              Defend the void boundaries. Dodge incoming plasma fire and shoot down waves of descending enemy interceptors.
            </p>
            
            <div className="arcade-font" style={{ backgroundColor: 'rgba(0,0,0,0.4)', padding: '1rem', borderRadius: '6px', border: '1px solid rgba(0, 243, 255, 0.15)', color: '#00f3ff', textAlign: 'left', margin: '0 0 1.5rem 0' }}>
              <div style={{ marginBottom: '0.5rem' }}>CONTROLS:</div>
              <div style={{ color: '#fff', fontSize: '0.65rem' }}>• Arrow Keys / A & D : STEER SHIP</div>
              <div style={{ color: '#fff', fontSize: '0.65rem', marginTop: '0.3rem' }}>• Spacebar : FIRE LASER</div>
            </div>

            {highScore > 0 && (
              <div className="arcade-font" style={{ margin: '1rem 0', color: '#ffb700' }}>
                CURRENT HIGH SCORE: {highScore}
              </div>
            )}

            <button className="neon-button" onClick={handleStartGame}>
              ENGAGE SYSTEMS
            </button>
          </div>
        </div>
      )}

      {/* 3. Game Over Screen Overlay */}
      {gameState === 'GAMEOVER' && (
        <div className="screen-overlay">
          <div className="glass-panel" style={{ borderColor: 'rgba(255, 0, 85, 0.4)', boxShadow: '0 0 25px rgba(255, 0, 85, 0.2)' }}>
            <h1 className="neon-text-pink" style={{ margin: '0 0 1rem 0', fontSize: '2rem' }}>
              Vanguard Fallen
            </h1>
            
            <p style={{ color: '#a0a5cf', fontSize: '1.1rem', margin: '0 0 1.5rem 0' }}>
              Your ship was vaporized in action.
            </p>

            <div className="arcade-font" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', margin: '0 0 1.5rem 0' }}>
              <div>
                FINAL SCORE: <span className="neon-text-cyan" style={{ fontSize: '1.2rem' }}>{score}</span>
              </div>
              {score >= highScore && score > 0 && (
                <div className="neon-text-gold blink-text" style={{ fontSize: '0.8rem' }}>
                  ★ NEW GALAXY RECORD ★
                </div>
              )}
            </div>

            <button 
              className="neon-button" 
              onClick={handleStartGame}
              style={{ color: '#ff0055', borderColor: '#ff0055', boxShadow: '0 0 10px rgba(255, 0, 85, 0.2)' }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#ff0055';
                e.target.style.color = '#020205';
                e.target.style.boxShadow = '0 0 20px #ff0055, 0 0 40px rgba(255, 0, 85, 0.6)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#ff0055';
                e.target.style.boxShadow = '0 0 10px rgba(255, 0, 85, 0.2)';
              }}
            >
              DEPLOY AGAIN
            </button>
          </div>
        </div>
      )}

      {/* The HTML5 Canvas Engine */}
      <CanvasEngine
        gameState={gameState}
        onScoreChange={handleScoreChange}
        onLivesChange={handleLivesChange}
        onGameOver={handleGameOver}
      />
    </div>
  );
};
export default GameContainer;
