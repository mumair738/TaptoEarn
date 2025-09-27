import { Card } from "@/components/ui/card";

interface TokenReward {
  symbol: string;
  amount: string;
  icon: string;
}

interface TokenRewardsProps {
  rewards: TokenReward[];
}

export default function TokenRewards({ rewards }: TokenRewardsProps) {
  return (
    <div className="w-full max-w-sm space-y-3">
      <h3 className="text-lg font-semibold text-center text-foreground mb-4" data-testid="text-rewards-title">
        Rewards Per Tap
      </h3>
      
      <div className="grid gap-3">
        {rewards.map((reward) => (
          <Card key={reward.symbol} className="p-4 bg-card/50 border-card-border hover-elevate">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center text-primary-foreground font-bold text-sm"
                  data-testid={`icon-token-${reward.symbol.toLowerCase()}`}
                >
                  {reward.icon}
                </div>
                <div>
                  <p className="font-semibold text-foreground" data-testid={`text-token-${reward.symbol.toLowerCase()}`}>
                    {reward.symbol}
                  </p>
                  <p className="text-xs text-muted-foreground">Token</p>
                </div>
              </div>
              
              <div className="text-right">
                <p 
                  className="font-mono text-lg font-bold text-chart-3"
                  data-testid={`text-amount-${reward.symbol.toLowerCase()}`}
                >
                  +{reward.amount}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      <div className="text-center pt-2">
        <p className="text-xs text-muted-foreground">
          Tokens sent directly to your wallet
        </p>
      </div>
    </div>
  );
}