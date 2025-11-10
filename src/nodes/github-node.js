/**
 * GitHub Node
 * Fetches files and data from GitHub repositories
 */

import axios from 'axios';
import { BaseNode } from './base-node.js';
import { config } from '../config/index.js';

export class GitHubNode extends BaseNode {
  async execute(data, context) {
    this.log('Fetching from GitHub');

    const { path, branch = 'main' } = this.config;
    const { token, owner, repo } = config.github;

    if (!path) {
      throw new Error('GitHub path not specified');
    }

    try {
      const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      let files = [];

      // Handle single file or directory
      if (Array.isArray(response.data)) {
        files = response.data.filter(item => item.type === 'file');
        this.log(`Found ${files.length} files`);
      } else if (response.data.type === 'file') {
        files = [response.data];
        this.log('Found 1 file');
      }

      // Fetch content for each file
      const filesWithContent = await Promise.all(
        files.map(async (file) => {
          const content = await this.fetchFileContent(file.download_url, token);
          return {
            name: file.name,
            path: file.path,
            content,
            sha: file.sha,
          };
        })
      );

      return {
        data: {
          files: filesWithContent,
          source: 'github',
          repo: `${owner}/${repo}`,
        },
        message: `Fetched ${filesWithContent.length} file(s) from GitHub`,
      };
    } catch (error) {
      this.error('Failed to fetch from GitHub', error);
      throw error;
    }
  }

  async fetchFileContent(url, token) {
    const response = await axios.get(url, {
      headers: {
        Authorization: `token ${token}`,
      },
    });
    return response.data;
  }
}
