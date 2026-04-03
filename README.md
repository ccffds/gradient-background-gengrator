# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Dual Color Selection Modes**:
  - **Free Mode**: Manually add and edit up to 8 colors with a color picker
  - **Recommended Mode**: Choose a single base color from a color wheel, select a color scheme, and get system-recommended harmonious color combinations
- **Multiple Color Schemes**: Choose from Analogous, Complementary, Triadic, Split Complementary, Tetradic, and Monochromatic
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Color Recommendation Algorithm

The recommended mode uses standard color theory to generate harmonious palettes based on a single base color:
- **Analogous**: Colors adjacent to the base color on the color wheel (±30°, ±60°) with lightness variations
- **Complementary**: The color directly opposite the base color (180°), plus variations of both colors
- **Triadic**: Three colors equally spaced around the wheel (0°, 120°, 240°), plus lightness variations
- **Split Complementary**: Base color plus the two colors adjacent to its complement (150°, 210°)
- **Tetradic**: Four colors arranged in two complementary pairs (0°, 60°, 180°, 240°)
- **Monochromatic**: Variations in saturation and lightness of the base color only

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
