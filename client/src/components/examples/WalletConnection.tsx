import WalletConnection from '../WalletConnection';

export default function WalletConnectionExample() {
  const handleConnect = () => {
    console.log('Connect wallet triggered');
  };

  const handleDisconnect = () => {
    console.log('Disconnect wallet triggered');
  };

  return (
    <div className="p-8 bg-background min-h-screen flex items-center justify-center">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Disconnected state */}
        <WalletConnection 
          onConnect={handleConnect}
        />
        
        {/* Connected state */}
        <WalletConnection 
          walletAddress="0x1234567890abcdef1234567890abcdef12345678"
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
        />
      </div>
    </div>
  );
}