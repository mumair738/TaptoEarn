import ClaimTracker from '../ClaimTracker';

export default function ClaimTrackerExample() {
  return (
    <div className="p-8 bg-background min-h-screen flex items-center justify-center">
      <ClaimTracker 
        claimsUsed={0}
        maxClaims={2}
        timeUntilReset="23h 45m"
      />
    </div>
  );
}