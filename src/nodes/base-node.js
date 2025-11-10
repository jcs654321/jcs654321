/**
 * Base Node Class
 * All workflow nodes extend this class
 */

export class BaseNode {
  constructor(config = {}) {
    this.config = config;
  }

  /**
   * Execute the node
   * @param {Object} data - Input data from previous node
   * @param {Object} context - Workflow execution context
   * @returns {Promise<Object>} - { data, message }
   */
  async execute(data, context) {
    throw new Error('Node must implement execute method');
  }

  /**
   * Validate required configuration
   * @param {Array<string>} required - Required config keys
   */
  validateConfig(required = []) {
    const missing = required.filter(key => !this.config[key]);
    if (missing.length > 0) {
      throw new Error(`Missing required config: ${missing.join(', ')}`);
    }
  }

  /**
   * Log node activity
   * @param {string} message
   */
  log(message) {
    console.log(`[${this.constructor.name}] ${message}`);
  }

  /**
   * Log node error
   * @param {string} message
   * @param {Error} error
   */
  error(message, error = null) {
    console.error(`[${this.constructor.name}] ${message}`, error || '');
  }
}
