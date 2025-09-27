# Tap to Earn

यह एक Farcaster Frame mini-app है जिसमें यूज़र दिन में 2 बार tap कर सकते हैं और वे rewards पाएँगे:

- Network: **Base chain**
- Reward per tap:
  - ZORA = 0.00001  
  - AVNT = 0.000001  
- Limit: Maximum **2 claims/day** per Farcaster ID  
- Tokens sender: एक wallet (private key सुरक्षित तरीके से stored)  
- Token transfer: `ethers.js` के ज़रिए

## Setup

1. `.env` file बनाओ और उसमें:

```env
# Base Network Configuration
RPC_URL=https://mainnet.base.org

# Wallet Configuration (KEEP PRIVATE!)
PRIVATE_KEY=your_private_key_here

# Token Contract Addresses on Base
ZORA_ADDRESS=0x_zora_contract_address
AVNT_ADDRESS=0x_avnt_contract_address

# Server Configuration  
PORT=5000
NODE_ENV=development
```

2. Dependencies install करें:
```bash
npm install
```

3. Server start करें:
```bash
npm run dev
```

## API Endpoints

### POST /api/claim
Claim tokens for a Farcaster user.

**Request Body:**
```json
{
  "farcasterId": "user123",
  "toAddress": "0x1234567890abcdef1234567890abcdef12345678"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Claim successful", 
  "count": 1,
  "txHashes": {
    "zora": "0xabc...",
    "avnt": "0xdef..."
  }
}
```

### GET /api/claim-status/:farcasterId
Check current claim status for a user.

**Response:**
```json
{
  "count": 1,
  "remaining": 1,
  "canClaim": true
}
```

## File Structure

```
/README.md
/server/
  index.ts        # Main server file
  routes.ts       # API routes with blockchain integration
  storage.ts      # JSON file-based storage
/shared/
  schema.ts       # Data schemas and validation
/frame/
  frame.html      # Farcaster Frame interface
/db.json          # Claims database (auto-generated)
/.env             # Environment variables
```

## Features

- ✅ Farcaster Frame integration
- ✅ Base network blockchain integration
- ✅ Daily claim limits (2 per day per Farcaster ID)
- ✅ Automatic token transfers (ZORA & AVNT)
- ✅ JSON-based claim tracking
- ✅ Real-time claim status checking
- ✅ Transaction hash tracking

## Usage

1. Visit `/frame/frame.html` in browser
2. Enter your Farcaster ID and wallet address
3. Click "Tap to Claim" to receive tokens
4. Maximum 2 claims per day per Farcaster ID

The app will automatically transfer ZORA and AVNT tokens to your wallet address on successful claim.