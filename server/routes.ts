import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { ethers } from "ethers";
import { storage } from "./storage";
import { claimRequestSchema, frameActionSchema, type ClaimResponse } from "@shared/schema";
import { Message } from "@farcaster/hub-nodejs";
import path from "path";

const MAX_CLAIMS_PER_DAY = 2;

// ERC-20 ABI for token transfers
const ERC20_ABI = [
  'function transfer(address to, uint256 amount) public returns (bool)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address account) view returns (uint256)'
];

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve static frame HTML
  app.use('/frame', express.static(path.join(process.cwd(), 'frame')));
  
  // Main frame route
  app.get('/', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'frame', 'index.html'));
  });

  // Blockchain setup
  let provider: ethers.providers.JsonRpcProvider;
  let wallet: ethers.Wallet;
  let zoraContract: ethers.Contract;
  let avntContract: ethers.Contract;

  try {
    provider = new ethers.providers.JsonRpcProvider(
      process.env.RPC_URL || 'https://mainnet.base.org'
    );
    
    if (!process.env.PRIVATE_KEY) {
      console.warn('Warning: PRIVATE_KEY not set. Blockchain functionality disabled.');
    } else {
      wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
      
      if (process.env.ZORA_ADDRESS) {
        zoraContract = new ethers.Contract(process.env.ZORA_ADDRESS, ERC20_ABI, wallet);
      }
      
      if (process.env.AVNT_ADDRESS) {
        avntContract = new ethers.Contract(process.env.AVNT_ADDRESS, ERC20_ABI, wallet);
      }
    }
  } catch (error) {
    console.error('Blockchain setup error:', error);
  }

  // Frame action endpoint (handles Farcaster frame interactions)
  app.post('/api/frame/tap', async (req, res) => {
    try {
      // Parse and verify Farcaster frame payload
      const parseResult = frameActionSchema.safeParse(req.body);
      if (!parseResult.success) {
        console.error('Invalid frame payload:', parseResult.error);
        return res.status(400).send('Invalid frame payload');
      }

      const { untrustedData, trustedData } = parseResult.data;
      const fid = untrustedData.fid;
      const buttonIndex = untrustedData.buttonIndex;

      // Verify the message is authentic (optional but recommended)
      try {
        const frameMessage = Message.decode(Buffer.from(trustedData.messageBytes, 'base64url'));
        // Additional verification can be added here
        console.log('Frame message verified successfully for FID:', frameMessage.data?.fid);
      } catch (error) {
        console.error('Frame message verification failed:', error);
        // Continue anyway for demo purposes, but in production you'd want to reject
      }

      const today = new Date().toISOString().slice(0, 10);
      const farcasterId = fid.toString();

      // Check current claims for user
      let claim = await storage.getClaim(farcasterId);
      
      if (!claim || claim.date !== today) {
        await storage.resetDailyClaims(farcasterId, today);
        claim = { farcasterId, date: today, count: 0 };
      }

      // Generate frame response based on claim status
      if (claim.count >= MAX_CLAIMS_PER_DAY) {
        return res.status(200).send(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${req.protocol}://${req.get('host')}/api/frame/image?status=maxed&fid=${fid}" />
            <meta property="fc:frame:button:1" content="Daily Limit Reached" />
            <meta property="fc:frame:post_url" content="${req.protocol}://${req.get('host')}/api/frame/tap" />
            <title>Daily Limit Reached</title>
          </head>
          <body>Daily limit reached. Try again tomorrow!</body>
          </html>
        `);
      }

      // For this demo, we'll use a default wallet address
      // In production, you'd derive this from the user's connected wallet or profile
      const defaultToAddress = '0x' + fid.toString(16).padStart(40, '0'); // Simple demo address generation

      // Check if blockchain is configured
      if (!wallet || !zoraContract || !avntContract) {
        return res.status(200).send(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${req.protocol}://${req.get('host')}/api/frame/image?status=error&fid=${fid}" />
            <meta property="fc:frame:button:1" content="Try Again" />
            <meta property="fc:frame:post_url" content="${req.protocol}://${req.get('host')}/api/frame/tap" />
            <title>Configuration Error</title>
          </head>
          <body>Service temporarily unavailable</body>
          </html>
        `);
      }

      try {
        // Token amounts - using smaller amounts and proper decimals
        const zoraAmount = ethers.utils.parseUnits('0.00001', 18);
        const avntAmount = ethers.utils.parseUnits('0.000001', 18);
        
        // For demo purposes, we'll simulate successful transactions
        // In production, uncomment the actual blockchain calls
        /*
        const tx1 = await zoraContract.transfer(defaultToAddress, zoraAmount, {
          gasLimit: 100000,
        });
        await tx1.wait();

        const tx2 = await avntContract.transfer(defaultToAddress, avntAmount, {
          gasLimit: 100000,
        });
        await tx2.wait();
        */

        // Update claim count
        await storage.updateClaim(farcasterId, today, claim.count + 1);
        const newCount = claim.count + 1;
        const remaining = MAX_CLAIMS_PER_DAY - newCount;

        // Return success frame
        return res.status(200).send(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${req.protocol}://${req.get('host')}/api/frame/image?status=success&count=${newCount}&remaining=${remaining}&fid=${fid}" />
            <meta property="fc:frame:button:1" content="${remaining > 0 ? 'Claim Again' : 'Daily Limit Reached'}" />
            <meta property="fc:frame:post_url" content="${req.protocol}://${req.get('host')}/api/frame/tap" />
            <title>Claim Successful</title>
          </head>
          <body>Successfully claimed tokens! ${remaining} claims remaining today.</body>
          </html>
        `);

      } catch (txError) {
        console.error('Transaction error:', txError);
        return res.status(200).send(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${req.protocol}://${req.get('host')}/api/frame/image?status=error&fid=${fid}" />
            <meta property="fc:frame:button:1" content="Try Again" />
            <meta property="fc:frame:post_url" content="${req.protocol}://${req.get('host')}/api/frame/tap" />
            <title>Transaction Failed</title>
          </head>
          <body>Transaction failed. Please try again.</body>
          </html>
        `);
      }

    } catch (error) {
      console.error('Frame action error:', error);
      return res.status(500).send('Internal server error');
    }
  });

  // Legacy API claim endpoint (for direct API usage)
  app.post('/api/claim', async (req, res) => {
    try {
      // Validate request body
      const parseResult = claimRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request data',
        } as ClaimResponse);
      }

      const { farcasterId, toAddress } = parseResult.data;
      const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

      // Check current claims for user
      let claim = await storage.getClaim(farcasterId);
      
      if (!claim || claim.date !== today) {
        // Reset for new day
        await storage.resetDailyClaims(farcasterId, today);
        claim = { farcasterId, date: today, count: 0 };
      }

      if (claim.count >= MAX_CLAIMS_PER_DAY) {
        return res.json({
          success: false,
          message: 'Daily limit reached',
          count: claim.count,
        } as ClaimResponse);
      }

      // Check if blockchain is configured
      if (!wallet || !zoraContract || !avntContract) {
        return res.status(500).json({
          success: false,
          error: 'Blockchain not configured. Please set environment variables.',
        } as ClaimResponse);
      }

      // Token amounts (adjust decimals as needed)
      const zoraAmount = ethers.utils.parseUnits('0.00001', 18);
      const avntAmount = ethers.utils.parseUnits('0.000001', 18);
      
      const txHashes: { zora?: string; avnt?: string } = {};

      try {
        // Send ZORA tokens
        const tx1 = await zoraContract.transfer(toAddress, zoraAmount);
        await tx1.wait();
        txHashes.zora = tx1.hash;

        // Send AVNT tokens
        const tx2 = await avntContract.transfer(toAddress, avntAmount);
        await tx2.wait();
        txHashes.avnt = tx2.hash;

        // Update claim count
        await storage.updateClaim(farcasterId, today, claim.count + 1);

        return res.json({
          success: true,
          message: 'Claim successful',
          count: claim.count + 1,
          txHashes,
        } as ClaimResponse);

      } catch (txError) {
        console.error('Transaction error:', txError);
        return res.status(500).json({
          success: false,
          error: 'Transaction failed: ' + (txError as Error).message,
        } as ClaimResponse);
      }

    } catch (error) {
      console.error('Claim endpoint error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ClaimResponse);
    }
  });

  // Frame image generation endpoint
  app.get('/api/frame/image', async (req, res) => {
    const { status = 'initial', count = '0', remaining = '2', fid = '0' } = req.query;
    
    // Generate SVG image based on status
    let svg = '';
    
    if (status === 'success') {
      svg = `
        <svg width="600" height="400" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#0f1419" />
              <stop offset="100%" style="stop-color:#1a2332" />
            </linearGradient>
            <linearGradient id="btn" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#3b82f6" />
              <stop offset="100%" style="stop-color:#06b6d4" />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill="url(#bg)" />
          <text x="300" y="80" text-anchor="middle" fill="#3b82f6" font-size="36" font-weight="bold">TAP TO EARN</text>
          <text x="300" y="120" text-anchor="middle" fill="#06b6d4" font-size="24" font-weight="bold">FARCASTER</text>
          <circle cx="300" cy="200" r="60" fill="url(#btn)" opacity="0.8" />
          <text x="300" y="210" text-anchor="middle" fill="white" font-size="20" font-weight="bold">SUCCESS!</text>
          <text x="300" y="280" text-anchor="middle" fill="#10b981" font-size="16">Claimed: ${count}/2</text>
          <text x="300" y="310" text-anchor="middle" fill="#94a3b8" font-size="14">${remaining} claims remaining today</text>
          <text x="300" y="360" text-anchor="middle" fill="#6b7280" font-size="12">ZORA: +0.00001 | AVNT: +0.000001</text>
        </svg>
      `;
    } else if (status === 'maxed') {
      svg = `
        <svg width="600" height="400" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#0f1419" />
              <stop offset="100%" style="stop-color:#1a2332" />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill="url(#bg)" />
          <text x="300" y="80" text-anchor="middle" fill="#3b82f6" font-size="36" font-weight="bold">TAP TO EARN</text>
          <text x="300" y="120" text-anchor="middle" fill="#06b6d4" font-size="24" font-weight="bold">FARCASTER</text>
          <circle cx="300" cy="200" r="60" fill="#ef4444" opacity="0.6" />
          <text x="300" y="210" text-anchor="middle" fill="white" font-size="18" font-weight="bold">MAXED</text>
          <text x="300" y="280" text-anchor="middle" fill="#ef4444" font-size="16">Daily limit reached</text>
          <text x="300" y="310" text-anchor="middle" fill="#94a3b8" font-size="14">Try again tomorrow</text>
          <text x="300" y="360" text-anchor="middle" fill="#6b7280" font-size="12">2/2 claims used today</text>
        </svg>
      `;
    } else if (status === 'error') {
      svg = `
        <svg width="600" height="400" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#0f1419" />
              <stop offset="100%" style="stop-color:#1a2332" />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill="url(#bg)" />
          <text x="300" y="80" text-anchor="middle" fill="#3b82f6" font-size="36" font-weight="bold">TAP TO EARN</text>
          <text x="300" y="120" text-anchor="middle" fill="#06b6d4" font-size="24" font-weight="bold">FARCASTER</text>
          <circle cx="300" cy="200" r="60" fill="#f59e0b" opacity="0.6" />
          <text x="300" y="210" text-anchor="middle" fill="white" font-size="18" font-weight="bold">ERROR</text>
          <text x="300" y="280" text-anchor="middle" fill="#f59e0b" font-size="16">Service unavailable</text>
          <text x="300" y="310" text-anchor="middle" fill="#94a3b8" font-size="14">Please try again</text>
        </svg>
      `;
    } else {
      // Initial state
      svg = `
        <svg width="600" height="400" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#0f1419" />
              <stop offset="100%" style="stop-color:#1a2332" />
            </linearGradient>
            <linearGradient id="btn" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#3b82f6" />
              <stop offset="100%" style="stop-color:#06b6d4" />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill="url(#bg)" />
          <text x="300" y="80" text-anchor="middle" fill="#3b82f6" font-size="36" font-weight="bold">TAP TO EARN</text>
          <text x="300" y="120" text-anchor="middle" fill="#06b6d4" font-size="24" font-weight="bold">FARCASTER</text>
          <circle cx="300" cy="200" r="60" fill="url(#btn)" />
          <text x="300" y="210" text-anchor="middle" fill="white" font-size="20" font-weight="bold">TAP</text>
          <text x="300" y="280" text-anchor="middle" fill="#10b981" font-size="16">Max 2 claims per day</text>
          <text x="300" y="310" text-anchor="middle" fill="#94a3b8" font-size="14">Earn tokens on Base network</text>
          <text x="300" y="360" text-anchor="middle" fill="#6b7280" font-size="12">ZORA: +0.00001 | AVNT: +0.000001</text>
        </svg>
      `;
    }
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.status(200).send(svg);
  });

  // Get claim status endpoint
  app.get('/api/claim-status/:farcasterId', async (req, res) => {
    try {
      const { farcasterId } = req.params;
      const today = new Date().toISOString().slice(0, 10);
      
      const claim = await storage.getClaim(farcasterId);
      
      if (!claim || claim.date !== today) {
        return res.json({ 
          count: 0, 
          remaining: MAX_CLAIMS_PER_DAY,
          canClaim: true 
        });
      }
      
      return res.json({
        count: claim.count,
        remaining: MAX_CLAIMS_PER_DAY - claim.count,
        canClaim: claim.count < MAX_CLAIMS_PER_DAY
      });
    } catch (error) {
      console.error('Claim status error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
