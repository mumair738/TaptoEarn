import { z } from "zod";

// Claim tracking schema
export const claimSchema = z.object({
  farcasterId: z.string(),
  date: z.string(), // YYYY-MM-DD format
  count: z.number().min(0).max(2),
});

// API request/response schemas for regular API
export const claimRequestSchema = z.object({
  farcasterId: z.string().min(1),
  toAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum address"),
});

// Farcaster Frame payload schema
export const frameActionSchema = z.object({
  untrustedData: z.object({
    fid: z.number(),
    url: z.string(),
    messageHash: z.string(),
    timestamp: z.number(),
    network: z.number(),
    buttonIndex: z.number(),
    castId: z.object({
      fid: z.number(),
      hash: z.string(),
    }),
  }),
  trustedData: z.object({
    messageBytes: z.string(),
  }),
});

export const claimResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  error: z.string().optional(),
  count: z.number().optional(),
  txHashes: z.object({
    zora: z.string().optional(),
    avnt: z.string().optional(),
  }).optional(),
});

export type Claim = z.infer<typeof claimSchema>;
export type ClaimRequest = z.infer<typeof claimRequestSchema>;
export type ClaimResponse = z.infer<typeof claimResponseSchema>;
