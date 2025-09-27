import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TapButtonProps {
  onTap: () => void;
  isDisabled?: boolean;
  claimsRemaining: number;
}

export default function TapButton({ onTap, isDisabled = false, claimsRemaining }: TapButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handleTap = () => {
    if (!isDisabled && claimsRemaining > 0) {
      setIsPressed(true);
      onTap();
      setTimeout(() => setIsPressed(false), 200);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <Button
        onClick={handleTap}
        disabled={isDisabled || claimsRemaining === 0}
        data-testid="button-tap-earn"
        className={`
          h-32 w-32 rounded-full text-2xl font-bold text-white
          bg-gradient-to-br from-primary via-chart-1 to-chart-2
          border-2 border-primary/30
          shadow-xl shadow-primary/25
          transition-all duration-200 ease-out
          hover:scale-105 hover:shadow-2xl hover:shadow-primary/40
          active:scale-95
          disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
          relative overflow-hidden
          ${isPressed ? 'scale-95 shadow-3xl shadow-primary/60' : ''}
        `}
      >
        <div className="relative z-10">
          {claimsRemaining > 0 ? 'TAP' : 'MAXED'}
        </div>
        
        {/* Pulse animation for active state */}
        {!isDisabled && claimsRemaining > 0 && (
          <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" />
        )}
        
        {/* Glow effect */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-transparent via-white/10 to-transparent" />
      </Button>
      
      <div className="text-center">
        <p className="text-sm text-muted-foreground" data-testid="text-claims-status">
          {claimsRemaining > 0 
            ? `${claimsRemaining} claim${claimsRemaining === 1 ? '' : 's'} remaining today`
            : 'Daily limit reached'
          }
        </p>
      </div>
    </div>
  );
}