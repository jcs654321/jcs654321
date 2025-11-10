/**
 * Workflow Loader
 * Loads and validates workflow definitions
 */

import { readFile } from 'fs/promises';
import { join } from 'path';

/**
 * Load a workflow definition from file
 * @param {string} workflowName - Name of the workflow (without .json extension)
 * @returns {Promise<Object>} - Workflow definition
 */
export async function loadWorkflow(workflowName) {
  const workflowPath = join(process.cwd(), 'workflows', `${workflowName}.json`);

  try {
    const content = await readFile(workflowPath, 'utf-8');
    const workflow = JSON.parse(content);

    // Validate workflow structure
    validateWorkflow(workflow);

    return workflow;
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`Workflow not found: ${workflowName}`);
    }
    throw error;
  }
}

/**
 * Validate workflow definition
 * @param {Object} workflow
 */
function validateWorkflow(workflow) {
  if (!workflow.name) {
    throw new Error('Workflow must have a name');
  }

  if (!workflow.nodes || !Array.isArray(workflow.nodes)) {
    throw new Error('Workflow must have a nodes array');
  }

  // Validate each node
  workflow.nodes.forEach((node, index) => {
    if (!node.id) {
      throw new Error(`Node at index ${index} missing id`);
    }
    if (!node.type) {
      throw new Error(`Node ${node.id} missing type`);
    }
  });
}
