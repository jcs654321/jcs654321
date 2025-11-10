/**
 * JavaScript Parser Node
 * Parses and processes JavaScript/JSON files
 */

import { BaseNode } from './base-node.js';

export class ParserNode extends BaseNode {
  async execute(data, context) {
    this.log('Parsing files');

    const { files = [] } = data;

    if (!files || files.length === 0) {
      throw new Error('No files to parse');
    }

    const parsed = [];

    for (const file of files) {
      try {
        let parsedContent;

        // Determine file type and parse accordingly
        if (file.name.endsWith('.json')) {
          parsedContent = JSON.parse(file.content);
        } else if (file.name.endsWith('.js') || file.name.endsWith('.mjs')) {
          // Extract structured data from JavaScript
          parsedContent = this.parseJavaScript(file.content);
        } else {
          // Plain text
          parsedContent = { text: file.content };
        }

        parsed.push({
          ...file,
          parsed: parsedContent,
        });

        this.log(`Parsed: ${file.name}`);
      } catch (error) {
        this.error(`Failed to parse ${file.name}`, error);
        parsed.push({
          ...file,
          parseError: error.message,
        });
      }
    }

    return {
      data: {
        ...data,
        parsedFiles: parsed,
      },
      message: `Parsed ${parsed.length} file(s)`,
    };
  }

  parseJavaScript(content) {
    // Basic extraction of JSON-like objects from JavaScript
    // This is a simplified parser - for production, use a proper AST parser
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      // Fallback to text
    }

    return {
      text: content,
      type: 'javascript'
    };
  }
}
