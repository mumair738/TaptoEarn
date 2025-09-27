import TapButton from '../TapButton';

export default function TapButtonExample() {
  const handleTap = () => {
    console.log('Tap to earn triggered!');
  };

  return (
    <div className="p-8 bg-background min-h-screen flex items-center justify-center">
      <TapButton 
        onTap={handleTap}
        claimsRemaining={2}
        isDisabled={false}
      />
    </div>
  );
}