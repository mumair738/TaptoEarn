# Farcaster Frame "Tap to Earn" Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern gaming and crypto apps like Coinbase, Rainbow Wallet, and tap-to-earn games, combined with Farcaster's Frame specifications for optimal integration.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Background: 8 15% 8% (Deep dark blue-black)
- Primary Blue: 220 100% 60% (Vibrant electric blue)
- Secondary Blue: 200 80% 45% (Medium blue for accents)

**Supporting Colors:**
- Success Green: 142 76% 36% (For claim confirmations)
- Warning Orange: 38 92% 50% (For limits/warnings)
- Text Primary: 0 0% 95% (Near white)
- Text Secondary: 0 0% 70% (Muted gray)

### B. Typography
- **Primary Font**: Inter (Google Fonts)
- **Accent Font**: JetBrains Mono (for token amounts/addresses)
- **Hierarchy**: Bold headings (font-bold), regular body (font-normal), mono for technical data

### C. Layout System
**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- Tight spacing: p-2, m-2
- Standard spacing: p-4, m-4, gap-4
- Generous spacing: p-6, m-6, gap-6
- Large spacing: p-8, m-8 (for major sections)

### D. Component Library

**Frame Container**:
- Fixed 600x400px dimensions (Farcaster Frame requirement)
- Dark gradient background with subtle blue undertones
- Rounded corners (rounded-lg)

**Tap Button**:
- Large circular button (120px diameter)
- Electric blue gradient with glow effect
- Pulsing animation when active
- Disabled state with reduced opacity

**Token Display**:
- Cards showing ZORA/AVNT balances
- Monospace font for precise amounts
- Subtle border with blue accent

**Claim Counter**:
- Progress bar showing daily claims (X/2)
- Time remaining until reset
- Compact horizontal layout

**Wallet Connection**:
- Prominent "Connect Wallet" button when needed
- Truncated address display when connected
- Copy functionality with feedback

### E. Visual Treatments

**Gradients**:
- Hero background: Subtle dark blue to black gradient
- Button gradients: Electric blue to deeper blue
- Card backgrounds: Very subtle blue-gray gradients

**Effects**:
- Subtle glow effects on interactive elements
- Gentle transitions (200ms duration)
- Particle effects on successful claims (minimal)

## Frame-Specific Requirements

**Metadata Compliance**:
- Proper Open Graph tags for Frame detection
- 1.91:1 aspect ratio image
- Frame action buttons with clear CTAs

**Interactive Elements**:
- Single primary action button ("Tap to Earn")
- Secondary actions for wallet connection
- Clear state indicators (connected/disconnected, claims remaining)

**Content Hierarchy**:
1. Tap button (primary focus)
2. Token balances and claims remaining
3. Wallet connection status
4. Daily limit information

## Key Design Principles
- **Gaming Aesthetic**: Futuristic blue theme with energy/power visual metaphors
- **Clarity**: Clear claim status and remaining opportunities
- **Trust**: Professional appearance to build confidence in token transactions
- **Efficiency**: Optimized for quick daily interactions
- **Compliance**: Adheres to Farcaster Frame specifications and constraints

The design should feel like a premium crypto gaming experience while maintaining the functional constraints of the Farcaster Frame format.