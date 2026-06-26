function palette(slug: string) {
  const value = [...slug].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const hues = [184, 220, 266, 198, 242, 288];
  return [hues[value % hues.length], hues[(value + 2) % hues.length], hues[(value + 4) % hues.length]];
}

export async function GET(_: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const title = decodeURIComponent(slug).replace(/-/g, " ");
  const [a, b, c] = palette(slug);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop stop-color="hsl(${a} 90% 55%)"/>
      <stop offset="0.52" stop-color="hsl(${b} 88% 56%)"/>
      <stop offset="1" stop-color="hsl(${c} 86% 60%)"/>
    </linearGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.18"/></feComponentTransfer></filter>
  </defs>
  <rect width="1200" height="900" fill="#070A12"/>
  <circle cx="220" cy="160" r="360" fill="url(#g)" opacity="0.6"/>
  <circle cx="900" cy="660" r="420" fill="url(#g)" opacity="0.35"/>
  <path d="M0 650 C240 520 380 780 620 630 C810 512 920 390 1200 465 L1200 900 L0 900 Z" fill="url(#g)" opacity="0.42"/>
  <rect width="1200" height="900" filter="url(#grain)"/>
  <g fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2">
    <path d="M180 520 C300 390 430 610 560 480 S820 430 980 320"/>
    <path d="M230 590 C350 460 480 680 610 550 S870 500 1030 390" opacity="0.6"/>
  </g>
  <text x="84" y="750" fill="white" font-family="Inter, Arial" font-size="64" font-weight="800" letter-spacing="0">${title}</text>
  <text x="88" y="804" fill="rgba(255,255,255,0.72)" font-family="Inter, Arial" font-size="28">Aether Audio</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}
