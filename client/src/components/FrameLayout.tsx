import { useState, useEffect } from "react";
import TapButton from "./TapButton";
import TokenRewards from "./TokenRewards";
import ClaimTracker from "./ClaimTracker";
import WalletConnection from "./WalletConnection";
import backgroundImage from "@assets/generated_images/Futuristic_crypto_gaming_background_9f7ab6fc.png";

export default function FrameLayout() {
  const [claimsUsed, setClaimsUsed] = useState(0);
  const [walletAddress, setWalletAddress] = useState<string>();
  const [isConnecting, setIsConnecting] = useState(false);
  const [timeUntilReset, setTimeUntilReset] = useState("23h 45m");

  const maxClaims = 2;
  const claimsRemaining = maxClaims - claimsUsed;

  // Mock token rewards data
  const tokenRewards = [
    {
      symbol: 'ZORA',
      amount: '0.00001',
      icon: 'Z'
    },
    {
      symbol: 'AVNT', 
      amount: '0.000001',
      icon: 'A'
    }
  ];

  // Simulate countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      const diff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      setTimeUntilReset(`${hours}h ${minutes}m`);
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const handleTap = () => {
    if (claimsRemaining > 0 && walletAddress) {
      setClaimsUsed(prev => prev + 1);
      console.log('Claiming tokens...', { claimsUsed: claimsUsed + 1, walletAddress });
      
      // todo: remove mock functionality - simulate success
      console.log('Tokens claimed successfully!');
    }
  };

  const handleConnect = () => {
    setIsConnecting(true);
    // todo: remove mock functionality - simulate wallet connection
    setTimeout(() => {
      setWalletAddress("0x1234567890abcdef1234567890abcdef12345678");
      setIsConnecting(false);
      console.log('Wallet connected successfully');
    }, 1500);
  };

  const handleDisconnect = () => {
    setWalletAddress(undefined);
    console.log('Wallet disconnected');
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/90 to-background/95" />
      
      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-chart-1 to-chart-2 bg-clip-text text-transparent">
            TAP TO EARN
          </h1>
          <h2 className="text-2xl font-semibold text-foreground">FARCASTER</h2>
          <p className="text-muted-foreground">Earn tokens daily on Base network</p>
        </div>

        {/* Main Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full max-w-6xl items-center">
          {/* Token Rewards */}
          <div className="flex justify-center lg:justify-end">
            <TokenRewards rewards={tokenRewards} />
          </div>
          
          {/* Tap Button (Center) */}
          <div className="flex justify-center">
            <TapButton 
              onTap={handleTap}
              claimsRemaining={claimsRemaining}
              isDisabled={!walletAddress}
            />
          </div>
          
          {/* Right Panel */}
          <div className="flex flex-col items-center lg:items-start space-y-6">
            <ClaimTracker 
              claimsUsed={claimsUsed}
              maxClaims={maxClaims}
              timeUntilReset={timeUntilReset}
            />
            
            <WalletConnection
              walletAddress={walletAddress}
              isConnecting={isConnecting}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground space-y-1 pt-8">
          <p>Powered by Base Network</p>
          <p className="text-xs">Max 2 claims per day per Farcaster ID</p>
        </div>
      </div>
    </div>
  );
}