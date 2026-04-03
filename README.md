# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, color wheel selector, and intelligent color harmony recommendations.

## Features

- **Color Wheel Selector**: Interactive color wheel for selecting two colors simultaneously with drag-and-drop support
- **Dual Selection Modes**:
  - **Free Mode**: Manually select any two colors on the color wheel
  - **Recommended Mode**: AI-powered color harmony recommendations based on color theory
- **Color Harmony Algorithms**: Supports 6 types of color harmonies:
  - Complementary (互补色)
  - Analogous (类似色)
  - Triadic (三色搭配)
  - Split Complementary (分裂互补色)
  - Tetradic (四色搭配)
  - Monochromatic (单色搭配)
- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Theory

This application implements professional color theory algorithms to recommend the best color combinations:

### Color Harmony Types

| Type | Description | Use Case |
|------|-------------|----------|
| Complementary | Colors opposite on the color wheel (180° apart) | High contrast, vibrant designs |
| Analogous | Colors adjacent on the color wheel (±30°) | Harmonious, natural feel |
| Triadic | Three colors equally spaced (120° apart) | Balanced, colorful designs |
| Split Complementary | One color + two adjacent to its complement | Contrast with less tension |
| Tetradic | Four colors forming a rectangle on the wheel | Rich, complex palettes |
| Monochromatic | Variations of a single hue | Clean, elegant designs |

### Algorithm

The recommendation system calculates color distance using Euclidean distance in RGB space and scores each harmony type based on contrast and visual appeal.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
# or
yarn install
```

### Development

Run the Next.js development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

### Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or
yarn preview
```

### Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or
yarn deploy
```

## Testing

Run the color theory algorithm tests:

```bash
# Run tests using Node.js
node test-color-theory.js
```

### Test Coverage

The test suite includes:
- HEX ↔ RGB conversion
- RGB ↔ HSL conversion
- Color distance calculation
- Gradient color generation
- All 6 harmony type generations
- Best harmony recommendation

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example Response

Returns an SVG image with the specified gradient.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for gradient generation
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page with color wheel
├── components/
│   ├── ui/                   # UI components (Button, Card, Input)
│   └── ColorWheelSelector.tsx # Color wheel component
├── hooks/
│   └── useGradientGenerator.tsx # Gradient generation hook
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts # SVG generation logic
│   ├── colorTheory.ts        # Color theory algorithms
│   ├── constants.ts          # Color presets
│   └── utils.ts              # Utility functions
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## Technologies Used

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - Headless UI components
- **Lucide React** - Icons

## Color Wheel Features

### Free Mode
- Drag either color marker on the wheel
- Click anywhere on the wheel to set colors
- Manual HEX input for precise color selection
- Real-time preview of selected colors

### Recommended Mode
- Select a primary color
- System automatically recommends the best harmony type
- View all 6 harmony options
- One-click apply to gradient

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## License

MIT License - feel free to use this project for personal or commercial purposes.
