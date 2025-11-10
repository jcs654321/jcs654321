# Optimized Workflow Pipeline

A robust, production-ready workflow automation system with built-in optimizations for batch processing, consolidated messaging, and webhook support.

## Features

### ✨ Core Features
- **Modular Node System** - Extensible architecture with reusable nodes
- **Multiple Triggers** - Schedule (cron), Webhook, and Manual execution
- **Error Handling** - Graceful error handling with detailed reporting
- **Execution Tracking** - Monitor workflow executions in real-time

### 🚀 Optimizations Implemented

#### 1. **Batch File Processing (Drive Node)**
- Processes files in configurable batches (default: 10 files/batch)
- Parallel upload within batches for efficiency
- Rate-limiting delays between batches
- Reduces API calls and improves throughput

#### 2. **Consolidated Telegram Notifications**
- Single comprehensive message per workflow execution
- Includes success/failure summary for all steps
- File upload statistics
- Overall workflow status
- Eliminates message spam

#### 3. **Webhook Compatibility**
- RESTful webhook server with generic endpoints
- GitHub-specific webhook handler
- Secret-based authentication
- Async execution for fast response times
- Health check and monitoring endpoints

## Workflow Architecture

```
Schedule Trigger → GitHub → JavaScript Parser → OpenAI → Drive → Telegram → Sheets → Archive
```

### Node Descriptions

1. **GitHub Node** - Fetches files from GitHub repositories
2. **Parser Node** - Parses JavaScript/JSON files
3. **OpenAI Node** - Processes content with AI analysis
4. **Drive Node** - Uploads results to Google Drive (with batch optimization)
5. **Telegram Node** - Sends consolidated notifications
6. **Sheets Node** - Logs execution data to Google Sheets
7. **Archive Node** - Archives results to local storage

## Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
nano .env
```

## Configuration

Edit `.env` file with your API credentials:

```env
# GitHub
GITHUB_TOKEN=your_token
GITHUB_REPO_OWNER=your_username
GITHUB_REPO_NAME=your_repo

# OpenAI
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-4

# Google Drive & Sheets
GOOGLE_DRIVE_CLIENT_ID=your_id
GOOGLE_DRIVE_CLIENT_SECRET=your_secret
GOOGLE_DRIVE_REFRESH_TOKEN=your_token
GOOGLE_DRIVE_FOLDER_ID=your_folder
GOOGLE_SHEETS_ID=your_sheet_id

# Telegram
TELEGRAM_BOT_TOKEN=your_token
TELEGRAM_CHAT_ID=your_chat_id

# Workflow Settings
SCHEDULE_CRON=0 */6 * * *
BATCH_SIZE=10
BATCH_DELAY_MS=5000
```

## Usage

### Run Workflow Immediately

```bash
npm start run [workflow-name]

# Example
npm start run github-workflow
```

### Schedule Workflow

```bash
npm start schedule [workflow-name] [cron-expression]

# Example: Run every 6 hours
npm start schedule github-workflow "0 */6 * * *"

# Example: Run daily at midnight
npm start schedule github-workflow "0 0 * * *"
```

### Start Webhook Server

```bash
npm run webhook

# Server runs on port 3000 (configurable via WEBHOOK_PORT)
```

## Webhook Endpoints

### Generic Webhook
```bash
POST http://localhost:3000/webhook/:workflowName?secret=YOUR_SECRET

# Example
curl -X POST "http://localhost:3000/webhook/github-workflow?secret=mysecret" \
  -H "Content-Type: application/json" \
  -d '{"data": "your data"}'
```

### GitHub Webhook
```bash
POST http://localhost:3000/webhook/github

# Configure in GitHub repository settings:
# Settings → Webhooks → Add webhook
# Payload URL: https://your-domain.com/webhook/github
# Content type: application/json
# Events: Choose events to trigger workflow
```

### Health Check
```bash
GET http://localhost:3000/health
```

### List Executions
```bash
GET http://localhost:3000/executions
```

## Creating Custom Workflows

Create a JSON file in the `workflows/` directory:

```json
{
  "name": "my-workflow",
  "description": "My custom workflow",
  "nodes": [
    {
      "id": "fetch-data",
      "type": "github",
      "config": {
        "path": "data/",
        "branch": "main"
      }
    },
    {
      "id": "process",
      "type": "parser",
      "config": {}
    },
    {
      "id": "archive",
      "type": "archive",
      "config": {
        "path": "./my-archive"
      }
    }
  ]
}
```

## Available Node Types

- `github` - Fetch from GitHub
- `parser` - Parse JavaScript/JSON
- `openai` - AI processing
- `drive` - Google Drive upload (with batching)
- `telegram` - Consolidated notifications
- `sheets` - Google Sheets logging
- `archive` - Local file archiving

## Optimization Details

### Drive Node Batch Processing

```javascript
{
  "id": "upload-to-drive",
  "type": "drive",
  "config": {
    "batchSize": 10,      // Files per batch
    "batchDelay": 5000    // Delay between batches (ms)
  }
}
```

**Benefits:**
- Reduces API rate limit issues
- Parallel uploads within batches
- Better error handling per batch
- Configurable for your use case

### Telegram Consolidated Messaging

**Before Optimization:**
- ✅ Step 1 completed
- ✅ Step 2 completed
- ✅ Step 3 completed
- ❌ Step 4 failed
- ...

**After Optimization:**
- 🤖 **Workflow Report**
- ✅ Successful Steps (3)
- ❌ Failed Steps (1)
- 📁 Drive Files (15)
- ✨ Status: Completed with errors

**Benefits:**
- Single notification per workflow
- Complete overview at a glance
- No message spam
- Includes timing and statistics

### Webhook Optimization

**Features:**
- Async execution (fast response)
- Generic endpoint for any workflow
- Secret-based authentication
- GitHub-specific handler
- Monitoring endpoints

**Benefits:**
- Quick webhook responses
- Flexible trigger system
- Secure execution
- Easy integration

## Project Structure

```
jcs654321/
├── src/
│   ├── config/
│   │   └── index.js           # Configuration management
│   ├── nodes/
│   │   ├── base-node.js       # Base node class
│   │   ├── github-node.js     # GitHub integration
│   │   ├── parser-node.js     # File parsing
│   │   ├── openai-node.js     # OpenAI integration
│   │   ├── drive-node.js      # Drive with batching ⚡
│   │   ├── telegram-node.js   # Consolidated messaging ⚡
│   │   ├── sheets-node.js     # Sheets logging
│   │   ├── archive-node.js    # Local archiving
│   │   └── registry.js        # Node registry
│   ├── orchestrator/
│   │   └── engine.js          # Workflow execution engine
│   ├── triggers/
│   │   ├── webhook-server.js  # Webhook server ⚡
│   │   └── scheduler.js       # Cron scheduler
│   ├── utils/
│   │   └── workflow-loader.js # Workflow loader
│   └── index.js               # Main entry point
├── workflows/
│   ├── github-workflow.json   # Full workflow example
│   └── simple-workflow.json   # Simple test workflow
├── prompts/
│   └── tasks/
│       └── test_prompt.json   # Test prompt file
├── archive/                    # Archived results
├── .env.example               # Environment template
├── package.json
└── README.md
```

## Monitoring

### View Execution Logs
All executions are logged to console with timestamps and node details.

### Check Execution Status
```bash
curl http://localhost:3000/executions
```

### Archive Files
Results are automatically archived to `./archive/` directory with execution ID.

## Troubleshooting

### Webhook not triggering
- Check webhook secret matches `.env`
- Verify workflow file exists in `workflows/`
- Check server logs for errors

### Drive upload fails
- Verify Google credentials in `.env`
- Check folder ID is correct and accessible
- Reduce `BATCH_SIZE` if hitting rate limits

### Telegram notifications not sending
- Verify bot token and chat ID
- Test bot by messaging it first
- Check Telegram API status

## Contributing

To add custom nodes:

1. Create node class extending `BaseNode`
2. Implement `execute(data, context)` method
3. Register in `src/nodes/registry.js`
4. Use in workflow definitions

Example:
```javascript
import { BaseNode } from './base-node.js';

export class MyCustomNode extends BaseNode {
  async execute(data, context) {
    this.log('Executing custom logic');

    // Your logic here

    return {
      data: { /* output data */ },
      message: 'Custom node completed'
    };
  }
}
```

## License

MIT

## Support

For issues and questions, please check the documentation or create an issue in the repository.
