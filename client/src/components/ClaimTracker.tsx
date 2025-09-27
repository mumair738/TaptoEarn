import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";

interface ClaimTrackerProps {
  claimsUsed: number;
  maxClaims: number;
  timeUntilReset: string;
}

export default function ClaimTracker({ claimsUsed, maxClaims, timeUntilReset }: ClaimTrackerProps) {
  const progressValue = (claimsUsed / maxClaims) * 100;
  const claimsRemaining = maxClaims - claimsUsed;

  return (
    <Card className="p-4 w-full max-w-sm bg-card/50 border-card-border">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-foreground" data-testid="text-daily-claims">
            Daily Claims
          </h4>
          <div className="flex items-center space-x-1 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className="text-sm" data-testid="text-time-reset">
              {timeUntilReset}
            </span>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Claims used</span>
            <span className="font-mono text-foreground" data-testid="text-claims-count">
              {claimsUsed}/{maxClaims}
            </span>
          </div>
          
          <Progress 
            value={progressValue} 
            className="h-2"
            data-testid="progress-claims"
          />
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {claimsRemaining > 0 ? (
                <span data-testid="text-remaining-claims">
                  {claimsRemaining} claim{claimsRemaining === 1 ? '' : 's'} remaining
                </span>
              ) : (
                <span className="text-chart-4 font-medium" data-testid="text-limit-reached">
                  Daily limit reached
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}