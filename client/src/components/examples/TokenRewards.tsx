import TokenRewards from '../TokenRewards';

export default function TokenRewardsExample() {
  const mockRewards = [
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

  return (
    <div className="p-8 bg-background min-h-screen flex items-center justify-center">
      <TokenRewards rewards={mockRewards} />
    </div>
  );
}