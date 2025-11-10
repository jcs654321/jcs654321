/**
 * Telegram Node - OPTIMIZED WITH CONSOLIDATED MESSAGING
 * Sends consolidated success/failure notifications via Telegram
 */

import axios from 'axios';
import { BaseNode } from './base-node.js';
import { config } from '../config/index.js';

export class TelegramNode extends BaseNode {
  async execute(data, context) {
    this.log('Sending consolidated Telegram notification');

    // OPTIMIZATION: Consolidate all messages from workflow context
    const message = this.buildConsolidatedMessage(context, data);

    try {
      await this.sendTelegramMessage(message);

      return {
        data,
        message: 'Telegram notification sent',
      };
    } catch (error) {
      this.error('Failed to send Telegram message', error);
      throw error;
    }
  }

  /**
   * OPTIMIZATION: Build a single consolidated message with all workflow results
   */
  buildConsolidatedMessage(context, data) {
    const { workflow, executionId, startTime, messages } = context;
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    let message = `🤖 *Workflow Report*\n\n`;
    message += `📋 Workflow: ${workflow}\n`;
    message += `🆔 Execution: ${executionId}\n`;
    message += `⏱ Duration: ${duration}s\n\n`;

    // Success summary
    if (messages.success && messages.success.length > 0) {
      message += `✅ *Successful Steps (${messages.success.length})*\n`;
      messages.success.forEach(({ node, message: msg }) => {
        message += `  • ${node}: ${msg}\n`;
      });
      message += `\n`;
    }

    // Error summary
    if (messages.errors && messages.errors.length > 0) {
      message += `❌ *Failed Steps (${messages.errors.length})*\n`;
      messages.errors.forEach(({ node, error }) => {
        message += `  • ${node}: ${error}\n`;
      });
      message += `\n`;
    }

    // Data summary
    if (data.driveFiles && data.driveFiles.length > 0) {
      message += `📁 *Drive Files (${data.driveFiles.length})*\n`;
      data.driveFiles.slice(0, 5).forEach(file => {
        message += `  • ${file.name}\n`;
      });
      if (data.driveFiles.length > 5) {
        message += `  • ...and ${data.driveFiles.length - 5} more\n`;
      }
      message += `\n`;
    }

    // Overall status
    const hasErrors = messages.errors && messages.errors.length > 0;
    message += hasErrors
      ? `\n⚠️ *Status: Completed with errors*`
      : `\n✨ *Status: Success*`;

    return message;
  }

  /**
   * Send message to Telegram
   */
  async sendTelegramMessage(text) {
    const { botToken, chatId } = config.telegram;

    if (!botToken || !chatId) {
      throw new Error('Telegram configuration missing');
    }

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

    await axios.post(url, {
      chat_id: chatId,
      text,
      parse_mode: 'Markdown',
    });

    this.log('Message sent successfully');
  }
}
