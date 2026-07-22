// Entity Manager: handles update loops, collisions, particle systems, and starfields

import { ObjectPool } from './ObjectPool';
import { Enemy } from '../entities/Enemy';
import { Projectile } from '../entities/Projectile';
import { Particle } from '../entities/Particle';
import { SoundEffects } from './SoundEffects';

export class EntityManager {
  /**
   * @param {Player} player - Player instance
   * @param {number} gameWidth
   * @param {number} gameHeight
   * @param {Object} callbacks - Functions to notify React layer (onScore, onGameOver)
   */
  constructor(player, gameWidth, gameHeight, callbacks) {
    this.player = player;
    this.gameWidth = gameWidth;
    this.gameHeight = gameHeight;
    this.callbacks = callbacks;

    // Initialize recycled pools
    this.enemyPool = new ObjectPool(
      () => new Enemy(this.gameWidth, this.gameHeight),
      (enemy, type, x, y, speed, scoreValue) => enemy.reset(type, x, y, speed, scoreValue)
    );
    this.enemyPool.warmup(15);

    this.projectilePool = new ObjectPool(
      () => new Projectile(),
      (proj, x, y, speedY, isEnemy, color) => proj.reset(x, y, speedY, isEnemy, color)
    );
    this.projectilePool.warmup(30);

    this.particlePool = new ObjectPool(
      () => new Particle(),
      (part, x, y, color) => part.reset(x, y, color)
    );
    this.particlePool.warmup(150);

    // Active arrays
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];

    // Screen Shake effect state
    this.shakeIntensity = 0;
    this.shakeDecay = 0.9; // reduction multiplier per frame
    this.shakeOffset = { x: 0, y: 0 };

    // Spawning timers
    this.enemySpawnTimer = 0;

    // Generate parallax starfield background
    this.initStarfield();
  }

  /**
   * Set up stars for scrolling background
   */
  initStarfield() {
    this.stars = [];
    const layers = [
      { speed: 25, size: 0.8, count: 40, color: '#32325d' }, // Far background (slow, small, dim)
      { speed: 60, size: 1.2, count: 25, color: '#5b61a1' }, // Mid background
      { speed: 110, size: 1.8, count: 15, color: '#00f3ff' }  // Near stars (fast, cyan tint)
    ];

    layers.forEach(layer => {
      for (let i = 0; i < layer.count; i++) {
        this.stars.push({
          x: Math.random() * this.gameWidth,
          y: Math.random() * this.gameHeight,
          speed: layer.speed,
          size: layer.size,
          color: layer.color
        });
      }
    });
  }

  /**
   * Reset all entity arrays back to initial clean states
   */
  clear() {
    // Release all active entities back to their pools
    this.enemies.forEach(e => this.enemyPool.release(e));
    this.projectiles.forEach(p => this.projectilePool.release(p));
    this.particles.forEach(pt => this.particlePool.release(pt));

    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    
    this.shakeIntensity = 0;
    this.shakeOffset = { x: 0, y: 0 };
    this.enemySpawnTimer = 0.5; // slight delay before first enemy spawns
  }

  /**
   * Trigger screen shake
   * @param {number} intensity - pixel offset amplitude
   */
  triggerShake(intensity) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  /**
   * Spawn a player projectile
   */
  firePlayerLaser() {
    if (!this.player.canShoot()) return;

    // Play sound
    SoundEffects.playLaser();

    // Reset player weapon cooldown
    this.player.resetCooldown();

    // Spawn 1 centered laser moving upward
    const laserX = this.player.x + this.player.width / 2;
    const laserY = this.player.y - 10;
    const speedY = -700; // upward speed
    
    const laser = this.projectilePool.acquire(laserX, laserY, speedY, false, '#00f3ff');
    this.projectiles.push(laser);

    // Minor screen shake on shot recoil for impact
    this.triggerShake(1.5);
  }

  /**
   * Spawn explosion particle cluster
   */
  createExplosion(x, y, color, count = 15) {
    for (let i = 0; i < count; i++) {
      const particle = this.particlePool.acquire(x, y, color);
      this.particles.push(particle);
    }
  }

  /**
   * Update the difficulty factors and handle spawning new enemies
   */
  handleEnemySpawning(dt, score) {
    this.enemySpawnTimer -= dt;
    if (this.enemySpawnTimer > 0) return;

    // Calculate difficulty coefficients based on current score
    // Deeper play scales down spawn interval and increases speed
    const baseSpawnRate = 2.0;
    const minSpawnRate = 0.55;
    const spawnRate = Math.max(minSpawnRate, baseSpawnRate - (score / 150));
    
    this.enemySpawnTimer = spawnRate;

    // Spawn coordinate margins
    const spawnX = 20 + Math.random() * (this.gameWidth - 70);
    const spawnY = -40; // start off-screen
    
    const baseSpeed = 120;
    const maxSpeedAddition = 220;
    const speed = baseSpeed + Math.min(maxSpeedAddition, score * 0.85);

    // Determine type: Sine enemies unlock after score > 40
    let type = 'basic';
    let scoreVal = 10;
    if (score > 40) {
      const sineChance = Math.min(0.65, (score - 40) / 200);
      if (Math.random() < sineChance) {
        type = 'sine';
        scoreVal = 20; // oscillation enemies are worth double
      }
    }

    const enemy = this.enemyPool.acquire(type, spawnX, spawnY, speed, scoreVal);
    this.enemies.push(enemy);
  }

  /**
   * Enemies have a chance to fire lasers downward depending on score/difficulty
   */
  handleEnemyFiring(dt, score) {
    if (score < 20) return; // enemies only start shooting after score 20

    // Shooting chance scaling with score
    const fireChancePerSec = Math.min(0.35, 0.08 + (score / 600));

    this.enemies.forEach(enemy => {
      // Don't fire if off-screen or basic enemies shoot rarely
      if (enemy.y < 10 || enemy.y > this.gameHeight - 200) return;

      const roll = Math.random();
      const fireThreshold = fireChancePerSec * dt;
      
      if (roll < fireThreshold) {
        // Fire enemy laser (neon orange) moving down
        const laserX = enemy.x + enemy.width / 2;
        const laserY = enemy.y + enemy.height;
        const speedY = 350 + Math.min(150, score * 0.5); // speeds up with score
        
        const laser = this.projectilePool.acquire(laserX, laserY, speedY, true, '#ff5500');
        this.projectiles.push(laser);
      }
    });
  }

  /**
   * AABB Collision Detection Helper
   */
  checkCollision(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  /**
   * Update loops for physics and collision checking
   */
  update(dt, score) {
    // 1. Update Screen Shake
    if (this.shakeIntensity > 0.1) {
      const angle = Math.random() * Math.PI * 2;
      this.shakeOffset.x = Math.cos(angle) * this.shakeIntensity;
      this.shakeOffset.y = Math.sin(angle) * this.shakeIntensity;
      this.shakeIntensity *= this.shakeDecay;
    } else {
      this.shakeOffset = { x: 0, y: 0 };
      this.shakeIntensity = 0;
    }

    // 2. Update Starfield
    this.stars.forEach(star => {
      star.y += star.speed * dt;
      if (star.y > this.gameHeight) {
        star.y = 0;
        star.x = Math.random() * this.gameWidth;
      }
    });

    // 3. Spawns and Firing logic
    this.handleEnemySpawning(dt, score);
    this.handleEnemyFiring(dt, score);

    // 4. Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(dt);
      
      // Cleanup out of bounds lasers
      if (p.y < -30 || p.y > this.gameHeight + 30) {
        this.projectilePool.release(p);
        this.projectiles.splice(i, 1);
      }
    }

    // 5. Update Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(dt);

      // If an enemy breaches past the bottom line, player takes a life penalty!
      if (enemy.y > this.gameHeight) {
        this.createExplosion(enemy.x + enemy.width / 2, this.gameHeight - 10, '#ff0055', 10);
        this.enemyPool.release(enemy);
        this.enemies.splice(i, 1);
        
        // Damage player
        const isDead = this.player.takeDamage();
        this.triggerShake(12);
        SoundEffects.playExplosion();
        
        // Notify React
        this.callbacks.onLivesChange(this.player.lives);
        if (isDead) {
          SoundEffects.playGameOver();
          this.callbacks.onGameOver();
        }
      }
    }

    // 6. Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.update(dt);
      
      if (!pt.active) {
        this.particlePool.release(pt);
        this.particles.splice(i, 1);
      }
    }

    // 7. Check Collisions: Lasers vs Entities
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      const pBox = proj.getHitbox();

      if (!proj.isEnemy) {
        // Player Laser vs Enemy Ships
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const enemy = this.enemies[j];
          const eBox = enemy.getHitbox();

          if (this.checkCollision(pBox, eBox)) {
            // Collision!
            const hitX = enemy.x + enemy.width / 2;
            const hitY = enemy.y + enemy.height / 2;
            
            // Create explosion visual effect (matching enemy color)
            const color = enemy.type === 'sine' ? '#ffae00' : '#ff0055';
            this.createExplosion(hitX, hitY, color, 16);
            SoundEffects.playExplosion();
            
            this.triggerShake(5.0);

            // Notify React Score
            this.callbacks.onScore(enemy.scoreValue);

            // Clean up/recycle both
            this.enemyPool.release(enemy);
            this.enemies.splice(j, 1);

            this.projectilePool.release(proj);
            this.projectiles.splice(i, 1);
            break; // break enemy loop, check next laser
          }
        }
      } else {
        // Enemy Laser vs Player
        if (!this.player.isInvulnerable) {
          const playerBox = this.player.getHitbox();
          if (this.checkCollision(pBox, playerBox)) {
            const hitX = proj.x;
            const hitY = proj.y + proj.height;
            
            this.createExplosion(hitX, hitY, '#ffb700', 12);
            SoundEffects.playExplosion();
            this.triggerShake(10.0);

            // Clean up/recycle laser
            this.projectilePool.release(proj);
            this.projectiles.splice(i, 1);

            // Apply Damage
            const isDead = this.player.takeDamage();
            this.callbacks.onLivesChange(this.player.lives);
            if (isDead) {
              SoundEffects.playGameOver();
              this.callbacks.onGameOver();
            }
          }
        }
      }
    }

    // 8. Check Collision: Enemy Ships vs Player Ship
    if (!this.player.isInvulnerable) {
      const playerBox = this.player.getHitbox();
      
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const enemy = this.enemies[j];
        const eBox = enemy.getHitbox();

        if (this.checkCollision(playerBox, eBox)) {
          // Explode the enemy
          const hitX = enemy.x + enemy.width / 2;
          const hitY = enemy.y + enemy.height / 2;
          const color = enemy.type === 'sine' ? '#ffae00' : '#ff0055';
          this.createExplosion(hitX, hitY, color, 20);
          
          this.enemyPool.release(enemy);
          this.enemies.splice(j, 1);

          // Explode part of the player
          this.createExplosion(playerBox.x + playerBox.width / 2, playerBox.y + playerBox.height / 2, '#00f3ff', 15);
          SoundEffects.playExplosion();
          
          this.triggerShake(15.0);

          // Apply damage
          const isDead = this.player.takeDamage();
          this.callbacks.onLivesChange(this.player.lives);
          if (isDead) {
            SoundEffects.playGameOver();
            this.callbacks.onGameOver();
          }
          break;
        }
      }
    }
  }

  /**
   * Draw background and entities with screen shake transformations applied
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    ctx.save();
    
    // Apply camera/screen shake translation
    ctx.translate(this.shakeOffset.x, this.shakeOffset.y);

    // Draw Parallax Starfield
    ctx.fillStyle = '#03030c';
    ctx.fillRect(0, 0, this.gameWidth, this.gameHeight);
    
    this.stars.forEach(star => {
      ctx.fillStyle = star.color;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    });

    // Draw active lasers
    this.projectiles.forEach(p => p.draw(ctx));

    // Draw active enemies
    this.enemies.forEach(e => e.draw(ctx));

    // Draw active particles
    this.particles.forEach(pt => pt.draw(ctx));

    // Draw player ship
    this.player.draw(ctx);

    ctx.restore();
  }
}
