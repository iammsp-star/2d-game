// Generic Object Pool Pattern for high frequency entities

export class ObjectPool {
  /**
   * @param {Function} factory - Function that returns a new object instance
   * @param {Function} reset - Function that resets an object's state on release/acquire
   */
  constructor(factory, reset) {
    this.factory = factory;
    this.reset = reset;
    this.pool = [];
    this.totalAllocated = 0;
  }

  /**
   * Warm up the pool with a set number of pre-allocated instances
   * @param {number} size
   */
  warmup(size) {
    for (let i = 0; i < size; i++) {
      const obj = this.factory();
      this.totalAllocated++;
      this.pool.push(obj);
    }
  }

  /**
   * Acquire an object from the pool or create a new one if the pool is empty
   * @param {...any} args - Arguments to pass to the reset function
   * @returns {any}
   */
  acquire(...args) {
    let obj;
    if (this.pool.length > 0) {
      obj = this.pool.pop();
    } else {
      obj = this.factory();
      this.totalAllocated++;
    }
    
    if (this.reset) {
      this.reset(obj, ...args);
    }
    obj.active = true;
    return obj;
  }

  /**
   * Return an object to the pool for reuse
   * @param {any} obj
   */
  release(obj) {
    if (!obj) return;
    obj.active = false;
    this.pool.push(obj);
  }

  /**
   * Get the current size of the pool
   * @returns {number}
   */
  getAvailableCount() {
    return this.pool.length;
  }

  /**
   * Get the total number of objects created since start
   * @returns {number}
   */
  getTotalAllocatedCount() {
    return this.totalAllocated;
  }
}
