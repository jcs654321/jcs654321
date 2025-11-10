import dotenv from 'dotenv';

dotenv.config();

export const config = {
  github: {
    token: process.env.GITHUB_TOKEN,
    owner: process.env.GITHUB_REPO_OWNER,
    repo: process.env.GITHUB_REPO_NAME,
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4',
  },
  drive: {
    clientId: process.env.GOOGLE_DRIVE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_DRIVE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
    folderId: process.env.GOOGLE_DRIVE_FOLDER_ID,
  },
  sheets: {
    id: process.env.GOOGLE_SHEETS_ID,
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID,
  },
  webhook: {
    port: process.env.WEBHOOK_PORT || 3000,
    secret: process.env.WEBHOOK_SECRET,
  },
  workflow: {
    scheduleCron: process.env.SCHEDULE_CRON || '0 */6 * * *',
    batchSize: parseInt(process.env.BATCH_SIZE) || 10,
    batchDelayMs: parseInt(process.env.BATCH_DELAY_MS) || 5000,
  },
};
