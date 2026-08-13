# n8n Automation — FlowERP

This directory contains the n8n workflow configuration for FlowERP inventory replenishment automation.

## Overview

n8n handles the automated business process triggered when product stock falls below the minimum threshold.

## Workflow: Low Stock Replenishment

```
Webhook (POST /webhook/stock-low)
   ↓
Receive Low Stock Event
   ↓
Validate Product Information
   ↓
Calculate Suggested Reorder Quantity
   ↓
POST /api/purchase-requests → Laravel
   ↓
POST /api/automation-logs → Laravel
   ↓
(Optional) Send Notification
```

## Reorder Formula

```
Target Stock = Minimum Stock × 3
Suggested Reorder = Target Stock - Current Stock
```

## Setup Instructions

### Option A: n8n Cloud
1. Create account at https://app.n8n.io
2. Import `workflow.json` from this directory
3. Set webhook URL in Laravel `.env`:
   ```
   N8N_WEBHOOK_URL=https://your-n8n-instance.cloud/webhook/stock-low
   ```

### Option B: n8n Self-hosted (Docker)
```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n
```
Then access at http://localhost:5678

### Option C: n8n Self-hosted (npm)
```bash
npm install n8n -g
n8n start
```

## Webhook Payload (from Laravel)

```json
{
  "product_id": 10,
  "sku": "MOU-001",
  "product_name": "Logitech Mouse",
  "current_stock": 3,
  "minimum_stock": 10,
  "suggested_reorder": 27
}
```

## Workflow File

Import `workflow.json` into your n8n instance to get the pre-configured workflow.

## Environment Variables

Set the following in Laravel `backend/.env`:

```env
N8N_WEBHOOK_URL=http://localhost:5678/webhook/stock-low
```
