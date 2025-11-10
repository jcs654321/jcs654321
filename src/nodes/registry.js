/**
 * Node Registry
 * Central registry for all workflow nodes
 */

import { GitHubNode } from './github-node.js';
import { ParserNode } from './parser-node.js';
import { OpenAINode } from './openai-node.js';
import { DriveNode } from './drive-node.js';
import { TelegramNode } from './telegram-node.js';
import { SheetsNode } from './sheets-node.js';
import { ArchiveNode } from './archive-node.js';

/**
 * Node registry - maps node type to class
 */
export const nodeRegistry = new Map([
  ['github', GitHubNode],
  ['parser', ParserNode],
  ['openai', OpenAINode],
  ['drive', DriveNode],
  ['telegram', TelegramNode],
  ['sheets', SheetsNode],
  ['archive', ArchiveNode],
]);

/**
 * Register a custom node
 * @param {string} type - Node type identifier
 * @param {Class} NodeClass - Node class
 */
export function registerNode(type, NodeClass) {
  nodeRegistry.set(type, NodeClass);
  console.log(`[Registry] Registered node: ${type}`);
}

/**
 * Get available node types
 * @returns {Array<string>}
 */
export function getNodeTypes() {
  return Array.from(nodeRegistry.keys());
}
