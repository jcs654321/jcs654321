/**
 * Webhook Server - OPTIMIZED FOR EXTERNAL TRIGGERS
 * Receives webhook events and triggers workflow execution
 */

import express from 'express';
import { WorkflowEngine } from '../orchestrator/engine.js';
import { config } from '../config/index.js';
import { loadWorkflow } from '../utils/workflow-loader.js';

const app = express();
const engine = new WorkflowEngine();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`[Webhook] ${req.method} ${req.path}`);
  next();
});

/**
 * OPTIMIZATION: Generic webhook endpoint that can trigger any workflow
 */
app.post('/webhook/:workflowName', async (req, res) => {
  const { workflowName } = req.params;
  const { secret } = req.query;

  // Verify webhook secret
  if (config.webhook.secret && secret !== config.webhook.secret) {
    console.error('[Webhook] Invalid secret');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  console.log(`[Webhook] Triggering workflow: ${workflowName}`);

  try {
    // Load workflow definition
    const workflow = await loadWorkflow(workflowName);

    // Execute workflow with webhook data
    const result = await engine.execute(workflow, {
      trigger: 'webhook',
      webhookData: req.body,
      headers: req.headers,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      executionId: result.executionId,
      status: result.status,
      duration: result.duration,
    });
  } catch (error) {
    console.error('[Webhook] Execution failed:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GitHub webhook endpoint (specialized)
 */
app.post('/webhook/github', async (req, res) => {
  const event = req.headers['x-github-event'];
  console.log(`[Webhook] GitHub event: ${event}`);

  // Quick response to GitHub
  res.status(202).json({ message: 'Webhook received' });

  try {
    // Determine workflow based on event type
    const workflowName = 'github-workflow';
    const workflow = await loadWorkflow(workflowName);

    // Execute workflow asynchronously
    engine.execute(workflow, {
      trigger: 'github',
      event,
      payload: req.body,
      timestamp: new Date().toISOString(),
    }).catch(error => {
      console.error('[Webhook] Background execution failed:', error);
    });
  } catch (error) {
    console.error('[Webhook] Failed to queue workflow:', error);
  }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * List active executions
 */
app.get('/executions', (req, res) => {
  const executions = Array.from(engine.executions.entries()).map(([id, exec]) => ({
    id,
    workflow: exec.workflow,
    status: exec.status,
    startTime: new Date(exec.startTime).toISOString(),
    duration: exec.duration,
  }));

  res.json({ executions });
});

// Start server
const PORT = config.webhook.port;

app.listen(PORT, () => {
  console.log(`🚀 Webhook server listening on port ${PORT}`);
  console.log(`📍 Webhook endpoint: http://localhost:${PORT}/webhook/:workflowName?secret=YOUR_SECRET`);
  console.log(`📍 GitHub webhook: http://localhost:${PORT}/webhook/github`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
});

export default app;
