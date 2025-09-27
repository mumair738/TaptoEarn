import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { ethers } from "ethers";
import { storage } from "./storage";
import { claimRequestSchema, type ClaimResponse } from "@shared/schema";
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

  // Claim endpoint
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
