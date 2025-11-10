/**
 * Google Sheets Node
 * Logs workflow results to Google Sheets
 */

import axios from 'axios';
import { BaseNode } from './base-node.js';
import { config } from '../config/index.js';

export class SheetsNode extends BaseNode {
  constructor(nodeConfig = {}) {
    super(nodeConfig);
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async execute(data, context) {
    this.log('Logging to Google Sheets');

    await this.ensureAccessToken();

    const rows = this.prepareRows(data, context);

    try {
      await this.appendRows(rows);

      return {
        data,
        message: `Logged ${rows.length} row(s) to Sheets`,
      };
    } catch (error) {
      this.error('Failed to write to Sheets', error);
      throw error;
    }
  }

  /**
   * Prepare rows for Sheets
   */
  prepareRows(data, context) {
    const timestamp = new Date().toISOString();
    const { executionId, workflow, status } = context;

    const rows = [];

    // Summary row
    rows.push([
      timestamp,
      executionId,
      workflow,
      status || 'completed',
      data.files?.length || 0,
      data.aiProcessed?.length || 0,
      data.driveFiles?.length || 0,
    ]);

    return rows;
  }

  /**
   * Append rows to Google Sheets
   */
  async appendRows(rows) {
    const spreadsheetId = config.sheets.id;
    const range = 'Sheet1!A:G'; // Adjust as needed

    const response = await axios.post(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append`,
      {
        values: rows,
      },
      {
        params: {
          valueInputOption: 'USER_ENTERED',
        },
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    this.log(`Appended ${response.data.updates.updatedRows} rows`);
  }

  /**
   * Ensure we have a valid access token (reuse Drive token logic)
   */
  async ensureAccessToken() {
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return;
    }

    const { clientId, clientSecret, refreshToken } = config.drive;

    const response = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    });

    this.accessToken = response.data.access_token;
    this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000;

    this.log('Access token refreshed');
  }
}
