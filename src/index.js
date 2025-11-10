#!/usr/bin/env node

/**
 * Workflow Pipeline - Main Entry Point
 * Orchestrates the complete workflow with schedule and webhook triggers
 */

import { WorkflowEngine } from './orchestrator/engine.js';
import { scheduler } from './triggers/scheduler.js';
import { loadWorkflow } from './utils/workflow-loader.js';
import { config } from './config/index.js';

async function main() {
  console.log('🚀 Workflow Pipeline Starting...\n');

  const engine = new WorkflowEngine();

  // Check command line arguments
  const args = process.argv.slice(2);
  const command = args[0];

  if (command === 'run') {
    // Run a specific workflow immediately
    const workflowName = args[1] || 'github-workflow';
    console.log(`Running workflow: ${workflowName}\n`);

    try {
      const workflow = await loadWorkflow(workflowName);
      const result = await engine.execute(workflow, {
        trigger: 'manual',
        startedAt: new Date().toISOString(),
      });

      console.log('\n✅ Workflow completed successfully');
      console.log(`Execution ID: ${result.executionId}`);
      console.log(`Duration: ${result.duration}ms`);
      console.log(`Status: ${result.status}`);

      process.exit(0);
    } catch (error) {
      console.error('\n❌ Workflow failed:', error.message);
      process.exit(1);
    }
  } else if (command === 'schedule') {
    // Start scheduler
    console.log('⏰ Starting scheduler...\n');

    const workflowName = args[1] || 'github-workflow';
    const cronExpression = args[2] || config.workflow.scheduleCron;

    scheduler.schedule(workflowName, cronExpression);

    console.log(`✅ Scheduled ${workflowName}: ${cronExpression}`);
    console.log('   Press Ctrl+C to stop\n');

    // Keep process alive
    process.on('SIGINT', () => {
      console.log('\n\n👋 Shutting down scheduler...');
      scheduler.unschedule(workflowName);
      process.exit(0);
    });
  } else if (command === 'webhook') {
    // Start webhook server (imports and runs webhook-server.js)
    console.log('🌐 Starting webhook server...\n');
    await import('./triggers/webhook-server.js');
  } else {
    // Show usage
    console.log('Usage:');
    console.log('  npm start run [workflow-name]       - Run a workflow immediately');
    console.log('  npm start schedule [workflow] [cron] - Schedule a workflow');
    console.log('  npm run webhook                     - Start webhook server');
    console.log('\nExamples:');
    console.log('  npm start run github-workflow');
    console.log('  npm start schedule github-workflow "0 */6 * * *"');
    console.log('  npm run webhook\n');

    process.exit(1);
  }
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
