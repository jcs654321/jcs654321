/**
 * Google Drive Node - OPTIMIZED WITH BATCH PROCESSING
 * Uploads files to Google Drive with batch handling for efficiency
 */

import axios from 'axios';
import { BaseNode } from './base-node.js';
import { config } from '../config/index.js';

export class DriveNode extends BaseNode {
  constructor(nodeConfig = {}) {
    super(nodeConfig);
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async execute(data, context) {
    this.log('Uploading to Google Drive with batch processing');

    const { aiProcessed = [], files = [] } = data;
    const batchSize = this.config.batchSize || config.workflow.batchSize;
    const batchDelay = this.config.batchDelay || config.workflow.batchDelayMs;

    // Prepare files for upload
    const filesToUpload = this.prepareFiles(aiProcessed, files);

    if (filesToUpload.length === 0) {
      return {
        data: {
          ...data,
          driveFiles: [],
        },
        message: 'No files to upload',
      };
    }

    this.log(`Uploading ${filesToUpload.length} files in batches of ${batchSize}`);

    // Get access token
    await this.ensureAccessToken();

    // Process files in batches
    const uploadedFiles = [];
    const batches = this.createBatches(filesToUpload, batchSize);

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      this.log(`Processing batch ${i + 1}/${batches.length} (${batch.length} files)`);

      // Upload batch in parallel
      const batchResults = await Promise.allSettled(
        batch.map(file => this.uploadFile(file))
      );

      // Collect results
      batchResults.forEach((result, idx) => {
        if (result.status === 'fulfilled') {
          uploadedFiles.push(result.value);
        } else {
          this.error(`Failed to upload ${batch[idx].name}`, result.reason);
        }
      });

      // Delay between batches to respect rate limits
      if (i < batches.length - 1) {
        this.log(`Waiting ${batchDelay}ms before next batch...`);
        await this.sleep(batchDelay);
      }
    }

    this.log(`Successfully uploaded ${uploadedFiles.length}/${filesToUpload.length} files`);

    return {
      data: {
        ...data,
        driveFiles: uploadedFiles,
      },
      message: `Uploaded ${uploadedFiles.length} file(s) to Drive in ${batches.length} batch(es)`,
    };
  }

  /**
   * OPTIMIZATION: Create batches for efficient processing
   */
  createBatches(items, batchSize) {
    const batches = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    return batches;
  }

  /**
   * Prepare files for upload
   */
  prepareFiles(aiProcessed, originalFiles) {
    return aiProcessed.map(processed => ({
      name: `processed_${processed.file}`,
      content: JSON.stringify(processed, null, 2),
      mimeType: 'application/json',
    }));
  }

  /**
   * Upload a single file to Google Drive
   */
  async uploadFile(file) {
    const metadata = {
      name: file.name,
      parents: [config.drive.folderId],
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', new Blob([file.content], { type: file.mimeType }));

    const response = await axios.post(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      form,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );

    return {
      id: response.data.id,
      name: response.data.name,
      webViewLink: `https://drive.google.com/file/d/${response.data.id}/view`,
    };
  }

  /**
   * Ensure we have a valid access token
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
    this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000; // 1 min buffer

    this.log('Access token refreshed');
  }

  /**
   * Sleep utility for batch delays
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
