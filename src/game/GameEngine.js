// Game Engine Orchestrator: hooks input, physics, entities, loops, and react state hooks

import { Player } from '../entities/Player';
import { EntityManager } from './EntityManager';
import { InputHandler } from './InputHandler';
import { GameLoop } from './GameLoop';

export class GameEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Object} callbacks - callbacks connecting engine back to React HUD overlays
   */
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    // Internal logical coordinate system resolution
    this.logicalWidth = 800;
    this.logicalHeight = 900;
    
    // Configure canvas internal resolution attributes
    this.canvas.width = this.logicalWidth;
    this.canvas.height = this.logicalHeight;
    
    this.callbacks = callbacks;
    this.score = 0;

    // Instantiate core modules
    this.player = new Player(this.logicalWidth, this.logicalHeight);
    
    // Map callbacks
    this.entityManager = new EntityManager(
      this.player,
      this.logicalWidth,
      this.logicalHeight,
      {
        onScore: this.addScore.bind(this),
        onLivesChange: this.callbacks.onLivesChange,
        onGameOver: this.handleGameOver.bind(this)
      }
    );

    this.inputHandler = new InputHandler();
    this.gameLoop = new GameLoop(this.tick.bind(this));
  }

  /**
   * Start a brand new game session
   */
  start() {
    this.score = 0;
    this.callbacks.onScoreChange(this.score);
    this.callbacks.onLivesChange(this.player.maxLives);
    
    this.player.reset();
    this.entityManager.clear();
    this.inputHandler.reset();
    
    this.gameLoop.start();
  }

  /**
   * Terminate active game loop and clean event listeners
   */
  destroy() {
    this.gameLoop.stop();
    this.inputHandler.stop();
  }

  /**
   * Add score and notify UI
   * @param {number} points
   */
  addScore(points) {
    this.score += points;
    this.callbacks.onScoreChange(this.score);
  }

  /**
   * Engine-level Game Over trigger
   */
  handleGameOver() {
    this.gameLoop.stop();
    this.callbacks.onGameOver(this.score);
  }

  /**
   * Frame lifecycle processor
   * @param {number} dt - delta time step
   */
  tick(dt) {
    // 1. Process Input
    const moveDir = this.inputHandler.getHorizontalDirection();
    const wantsToShoot = this.inputHandler.isFiring();

    // 2. Update player coordinates
    this.player.update(dt, moveDir);

    // 3. Process player shooting
    if (wantsToShoot) {
      this.entityManager.firePlayerLaser();
    }

    // 4. Update enemies, collisions, stars, particles
    this.entityManager.update(dt, this.score);

    // 5. Draw Frame
    // Clear last frame (redundant since entityManager fills rect, but safe)
    this.ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.entityManager.draw(this.ctx);
  }
}
