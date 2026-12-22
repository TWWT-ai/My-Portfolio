/**
 * The pixel pictures on project cards and story pages.
 *
 * Inline SVG on a 32x16 grid, one [x, y, width, height, colour, motion?] per
 * block. "up" and "side" blocks move while the card is hovered or focused (see
 * .px-up / .px-side in globals.css). Decorative, so hidden from screen readers.
 */

type Block = [number, number, number, number, string, ("up" | "side")?];

const K = "#111111";
const SKY = "#75c5de";
const DEEP = "#1f6c84";
const GOLD = "#e8b64c";
const PALE = "#f4f1e8";
const RED = "#d9534f";
const LEAF = "#3f6f52";
const GREEN = "#6dff8a";
const SKIN = "#f0c9a4";
const RULE = "#dddddd";

const ART = {
  gesture: [DEEP, [[12, 2, 2, 7, SKIN], [18, 2, 2, 7, SKIN], [14, 6, 4, 3, "#e0b088"], [12, 8, 8, 6, SKIN], [13, 14, 6, 2, "#e0b088"], [9, 1, 14, 1, GREEN], [9, 14, 3, 1, GREEN], [20, 14, 3, 1, GREEN], [9, 1, 1, 14, GREEN], [22, 1, 1, 14, GREEN]]],
  battle: [LEAF, [[0, 7, 32, 2, "#75a37f"], [15, 0, 2, 16, "#75a37f"], [4, 4, 3, 3, SKY, "side"], [7, 10, 3, 3, SKY, "side"], [22, 3, 3, 3, RED, "up"], [25, 11, 3, 3, RED, "up"], [14, 6, 4, 4, GOLD]]],
  network: ["#14384a", [[7, 4, 9, 1, SKY], [16, 4, 1, 8, SKY], [16, 11, 9, 1, SKY], [4, 3, 4, 4, PALE], [14, 2, 4, 4, GOLD, "up"], [14, 10, 4, 4, PALE], [24, 9, 4, 4, RED, "up"]]],
  code: ["#0d2733", [[3, 2, 9, 1, PALE], [3, 4, 7, 1, PALE], [3, 6, 15, 1, SKY], [2, 8, 20, 1, "#2c7f99"], [6, 8, 12, 1, GOLD, "side"], [6, 10, 10, 1, PALE], [3, 12, 2, 1, SKY]]],
  gravity: ["#a9dcea", [[0, 13, 32, 3, LEAF], [6, 4, 4, 4, RED, "up"], [14, 7, 5, 5, GOLD, "up"], [23, 3, 3, 3, DEEP, "up"]]],
  music: [GOLD, [[5, 8, 3, 6, K, "up"], [10, 4, 3, 10, DEEP, "up"], [15, 7, 3, 7, K, "up"], [20, 3, 3, 11, DEEP, "up"], [25, 6, 3, 8, K, "up"]]],
  http: ["#c4dfe8", [[3, 4, 6, 8, DEEP], [4, 5, 4, 1, PALE], [4, 7, 4, 1, PALE], [23, 4, 6, 8, DEEP], [24, 5, 4, 1, PALE], [24, 7, 4, 1, PALE], [10, 6, 3, 2, GOLD, "side"], [17, 9, 3, 2, RED, "side"]]],
  shell: ["#2b5b84", [[4, 3, 24, 10, K], [4, 3, 24, 1, PALE], [6, 6, 2, 1, GOLD], [7, 7, 2, 1, GOLD], [6, 8, 2, 1, GOLD], [10, 8, 6, 1, PALE, "side"]]],
  buggy: ["#dfe7d5", [[0, 12, 32, 4, "#8e8e8e"], [9, 6, 12, 4, RED, "side"], [17, 4, 4, 2, K, "side"], [10, 10, 3, 3, K, "side"], [17, 10, 3, 3, K, "side"]]],
  arena: ["#4a3b5e", [[5, 9, 3, 4, SKY, "side"], [13, 10, 2, 1, GOLD, "side"], [23, 8, 4, 5, RED, "up"], [0, 13, 32, 3, K]]],
  watergun: ["#1d4ed8", [[0, 13, 32, 3, "#173a9e"], [3, 8, 7, 3, RED], [10, 8, 3, 1, RED], [5, 6, 3, 2, SKY], [4, 11, 2, 3, "#a83a37"], [14, 6, 2, 1, SKY, "up"], [16, 4, 2, 1, SKY, "up"], [18, 3, 2, 1, SKY, "up"], [20, 4, 2, 1, SKY, "up"], [22, 6, 1, 2, SKY, "up"], [26, 5, 3, 5, PALE], [21, 9, 6, 1, "#ffffff"], [22, 10, 6, 2, PALE], [23, 12, 4, 2, PALE]]],
  tracker: ["#ffffff", [[4, 3, 24, 2, DEEP], [4, 6, 24, 1, RULE], [4, 8, 24, 1, RULE], [4, 10, 24, 1, RULE], [4, 12, 24, 1, RULE], [22, 6, 5, 1, LEAF], [22, 8, 4, 1, GOLD], [22, 10, 3, 1, GOLD]]],
  portfolio: ["#c9c9c9", [[4, 2, 24, 12, PALE], [4, 2, 24, 2, SKY], [6, 6, 8, 1, K], [6, 8, 6, 1, "#8a8a8a"], [18, 6, 7, 6, "#3a3a4a", "up"], [20, 9, 3, 1, GOLD, "up"]]],
  agent: ["#1f2a37", [[5, 4, 9, 8, SKY], [7, 6, 2, 2, K], [11, 6, 2, 2, K], [8, 10, 3, 1, K], [17, 5, 10, 1, PALE], [17, 7, 7, 1, GOLD, "side"], [17, 9, 9, 1, PALE], [17, 11, 5, 1, "#6fbf73"]]],
  quiz: ["#2c7f99", [[6, 2, 14, 12, PALE], [8, 4, 10, 1, K], [8, 7, 2, 2, GOLD], [11, 7, 7, 1, "#8a8a8a"], [8, 10, 2, 2, LEAF, "up"], [11, 10, 5, 1, "#8a8a8a"], [23, 5, 3, 5, GOLD, "up"]]],
} satisfies Record<string, [string, Block[]]>;

export type ArtName = keyof typeof ART;

export default function PixelArt({ name }: { name: ArtName }) {
  const [background, blocks] = ART[name] as [string, Block[]];
  return (
    <svg
      className="pixel-art"
      viewBox="0 0 32 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect width="32" height="16" fill={background} />
      {blocks.map(([x, y, width, height, fill, motion], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={width}
          height={height}
          fill={fill}
          className={motion && `px-${motion}`}
        />
      ))}
    </svg>
  );
}
