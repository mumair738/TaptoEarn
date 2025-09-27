import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet, Copy, Check, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WalletConnectionProps {
  walletAddress?: string;
  isConnecting?: boolean;
  onConnect: () => void;
  onDisconnect?: () => void;
}

export default function WalletConnection({ 
  walletAddress, 
  isConnecting = false, 
  onConnect, 
  onDisconnect 
}: WalletConnectionProps) {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const { toast } = useToast();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyAddress = async () => {
    if (!walletAddress) return;
    
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopiedAddress(true);
      toast({
        title: "Address copied!",
        description: "Wallet address copied to clipboard",
      });
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch (error) {
      console.error('Failed to copy address:', error);
    }
  };

  const openExplorer = () => {
    if (!walletAddress) return;
    // Base network explorer
    window.open(`https://basescan.org/address/${walletAddress}`, '_blank');
  };

  if (walletAddress) {
    return (
      <Card className="p-4 w-full max-w-sm bg-card/50 border-card-border">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Wallet className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground" data-testid="text-wallet-status">
                  Wallet Connected
                </p>
                <p className="text-xs text-muted-foreground">Base Network</p>
              </div>
            </div>
            <div className="w-2 h-2 rounded-full bg-chart-3" data-testid="indicator-connected" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-muted/30 rounded-md p-3">
              <span className="font-mono text-sm text-foreground" data-testid="text-wallet-address">
                {formatAddress(walletAddress)}
              </span>
              <div className="flex items-center space-x-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={copyAddress}
                  className="h-6 w-6"
                  data-testid="button-copy-address"
                >
                  {copiedAddress ? (
                    <Check className="w-3 h-3 text-chart-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={openExplorer}
                  className="h-6 w-6"
                  data-testid="button-view-explorer"
                >
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            </div>
            
            {onDisconnect && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onDisconnect}
                className="w-full"
                data-testid="button-disconnect"
              >
                Disconnect
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 w-full max-w-sm bg-card/50 border-card-border">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center mx-auto">
          <Wallet className="w-6 h-6 text-muted-foreground" />
        </div>
        
        <div>
          <p className="font-medium text-foreground mb-1" data-testid="text-connect-title">
            Connect Wallet
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Connect your wallet to receive token rewards
          </p>
        </div>
        
        <Button 
          onClick={onConnect}
          disabled={isConnecting}
          className="w-full"
          data-testid="button-connect-wallet"
        >
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </Button>
        
        <p className="text-xs text-muted-foreground">
          Supports Base network wallets
        </p>
      </div>
    </Card>
  );
}