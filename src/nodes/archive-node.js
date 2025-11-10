/**
 * Archive Node
 * Archives workflow data and results to local storage
 */

import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { BaseNode } from './base-node.js';

export class ArchiveNode extends BaseNode {
  async execute(data, context) {
    this.log('Archiving workflow results');

    const { executionId } = context;
    const archivePath = this.config.path || './archive';

    try {
      // Ensure archive directory exists
      await mkdir(archivePath, { recursive: true });

      // Create archive file
      const filename = `${executionId}.json`;
      const filepath = join(archivePath, filename);

      const archive = {
        executionId,
        workflow: context.workflow,
        timestamp: new Date().toISOString(),
        duration: context.duration,
        status: context.status,
        data,
        results: context.results,
        messages: context.messages,
      };

      await writeFile(filepath, JSON.stringify(archive, null, 2));

      this.log(`Archived to: ${filepath}`);

      return {
        data: {
          ...data,
          archived: true,
          archivePath: filepath,
        },
        message: `Archived to ${filename}`,
      };
    } catch (error) {
      this.error('Failed to archive', error);
      throw error;
    }
  }
}
