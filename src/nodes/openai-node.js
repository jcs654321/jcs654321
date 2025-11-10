/**
 * OpenAI Node
 * Processes content using OpenAI API
 */

import axios from 'axios';
import { BaseNode } from './base-node.js';
import { config } from '../config/index.js';

export class OpenAINode extends BaseNode {
  async execute(data, context) {
    this.log('Processing with OpenAI');

    const { parsedFiles = [] } = data;
    const { prompt = 'Summarize and analyze this content' } = this.config;

    if (!parsedFiles || parsedFiles.length === 0) {
      throw new Error('No parsed files to process');
    }

    const processed = [];

    for (const file of parsedFiles) {
      try {
        const content = this.extractContent(file);
        const result = await this.processWithOpenAI(content, prompt);

        processed.push({
          file: file.name,
          path: file.path,
          input: content.substring(0, 200) + '...',
          output: result,
        });

        this.log(`Processed: ${file.name}`);
      } catch (error) {
        this.error(`Failed to process ${file.name}`, error);
        processed.push({
          file: file.name,
          error: error.message,
        });
      }
    }

    return {
      data: {
        ...data,
        aiProcessed: processed,
      },
      message: `Processed ${processed.length} file(s) with OpenAI`,
    };
  }

  extractContent(file) {
    if (file.parsed) {
      return JSON.stringify(file.parsed, null, 2);
    }
    return file.content || '';
  }

  async processWithOpenAI(content, prompt) {
    const { apiKey, model } = config.openai;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model,
        messages: [
          {
            role: 'system',
            content: prompt,
          },
          {
            role: 'user',
            content,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0].message.content;
  }
}
