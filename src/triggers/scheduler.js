/**
 * Workflow Scheduler
 * Executes workflows on a schedule using cron
 */

import cron from 'node-cron';
import { WorkflowEngine } from '../orchestrator/engine.js';
import { config } from '../config/index.js';
import { loadWorkflow } from '../utils/workflow-loader.js';

export class WorkflowScheduler {
  constructor() {
    this.engine = new WorkflowEngine();
    this.tasks = new Map();
  }

  /**
   * Schedule a workflow to run on a cron schedule
   * @param {string} workflowName - Name of the workflow
   * @param {string} cronExpression - Cron expression (e.g., '0 */6 * * *')
   */
  schedule(workflowName, cronExpression) {
    if (this.tasks.has(workflowName)) {
      console.log(`[Scheduler] Workflow ${workflowName} already scheduled`);
      return;
    }

    console.log(`[Scheduler] Scheduling ${workflowName}: ${cronExpression}`);

    const task = cron.schedule(cronExpression, async () => {
      console.log(`[Scheduler] Executing scheduled workflow: ${workflowName}`);

      try {
        const workflow = await loadWorkflow(workflowName);
        const result = await this.engine.execute(workflow, {
          trigger: 'schedule',
          scheduledAt: new Date().toISOString(),
        });

        console.log(`[Scheduler] Completed: ${workflowName} (${result.duration}ms)`);
      } catch (error) {
        console.error(`[Scheduler] Failed: ${workflowName}`, error);
      }
    });

    this.tasks.set(workflowName, task);
  }

  /**
   * Unschedule a workflow
   * @param {string} workflowName
   */
  unschedule(workflowName) {
    const task = this.tasks.get(workflowName);
    if (task) {
      task.stop();
      this.tasks.delete(workflowName);
      console.log(`[Scheduler] Unscheduled: ${workflowName}`);
    }
  }

  /**
   * Get all scheduled tasks
   */
  getTasks() {
    return Array.from(this.tasks.keys());
  }
}

// Default scheduler instance
export const scheduler = new WorkflowScheduler();
