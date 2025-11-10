/**
 * Workflow Pipeline Orchestrator
 * Executes workflows with optimized batch processing and error handling
 */

import { nodeRegistry } from '../nodes/registry.js';

export class WorkflowEngine {
  constructor() {
    this.executions = new Map();
  }

  /**
   * Execute a workflow definition
   * @param {Object} workflow - Workflow definition
   * @param {Object} initialData - Initial data to pass to the workflow
   * @returns {Promise<Object>} - Execution result
   */
  async execute(workflow, initialData = {}) {
    const executionId = this.generateExecutionId();
    const context = {
      executionId,
      workflow: workflow.name,
      startTime: Date.now(),
      data: initialData,
      results: {},
      messages: {
        success: [],
        errors: [],
      },
    };

    this.executions.set(executionId, context);

    try {
      console.log(`[Engine] Starting workflow: ${workflow.name} (${executionId})`);

      // Execute nodes in sequence
      for (const nodeConfig of workflow.nodes) {
        const nodeResult = await this.executeNode(nodeConfig, context);
        context.results[nodeConfig.id] = nodeResult;

        // Pass output to next node
        if (nodeResult.data) {
          context.data = { ...context.data, ...nodeResult.data };
        }

        // Collect messages for consolidated notification
        if (nodeResult.message) {
          context.messages.success.push({
            node: nodeConfig.id,
            message: nodeResult.message,
          });
        }

        if (nodeResult.error) {
          context.messages.errors.push({
            node: nodeConfig.id,
            error: nodeResult.error,
          });
        }
      }

      context.endTime = Date.now();
      context.duration = context.endTime - context.startTime;
      context.status = 'completed';

      console.log(`[Engine] Workflow completed: ${workflow.name} (${context.duration}ms)`);

      return context;
    } catch (error) {
      context.status = 'failed';
      context.error = error.message;
      context.endTime = Date.now();
      context.duration = context.endTime - context.startTime;

      console.error(`[Engine] Workflow failed: ${workflow.name}`, error);
      throw error;
    }
  }

  /**
   * Execute a single node
   * @param {Object} nodeConfig - Node configuration
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} - Node result
   */
  async executeNode(nodeConfig, context) {
    const { type, id, config = {} } = nodeConfig;

    console.log(`[Engine] Executing node: ${id} (${type})`);

    const NodeClass = nodeRegistry.get(type);
    if (!NodeClass) {
      throw new Error(`Unknown node type: ${type}`);
    }

    const node = new NodeClass(config);
    const startTime = Date.now();

    try {
      const result = await node.execute(context.data, context);
      const duration = Date.now() - startTime;

      console.log(`[Engine] Node completed: ${id} (${duration}ms)`);

      return {
        success: true,
        data: result.data || {},
        message: result.message,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;

      console.error(`[Engine] Node failed: ${id}`, error);

      return {
        success: false,
        error: error.message,
        duration,
      };
    }
  }

  /**
   * Generate unique execution ID
   * @returns {string}
   */
  generateExecutionId() {
    return `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get execution status
   * @param {string} executionId
   * @returns {Object}
   */
  getExecution(executionId) {
    return this.executions.get(executionId);
  }
}
