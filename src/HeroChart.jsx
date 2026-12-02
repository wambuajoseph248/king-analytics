import { useState } from "react";

// Illustration only: fixed points so the page renders the same every time
const PATTERN = [
  [34, 232], [52, 196], [66, 244], [84, 210], [98, 168], [112, 222],
  [130, 188], [146, 206], [158, 146], [176, 180], [192, 128], [208, 172],
  [222, 138], [240, 154], [254, 98], [272, 134], [286, 82], [304, 118],
  [320, 72], [338, 106], [352, 56], [366, 86],
];

// The same dots, jumbled
const RAW = PATTERN.map((_, i) => [
  28 + ((i * 137) % 344),
  30 + ((i * 89) % 220),
]);

// The same dots again, stacked into a column chart
const SUMMARY = [2, 3, 4, 6, 7].flatMap((count, column) =>
  Array.from({ length: count }, (_, row) => [60 + column * 70, 244 - row * 30])
);

const VIEWS = {
  raw: {
    label: "Raw data",
    points: RAW,
    caption: "Responses as they arrive are hard to read.",
  },
  pattern: {
    label: "Pattern",
    points: PATTERN,
    caption: "Analysis finds the trend running through them.",
  },
  summary: {
    label: "Summary",
    points: SUMMARY,
    caption: "A clear chart you can put in your report.",
  },
};

function HeroChart() {
  const [view, setView] = useState("pattern");
  const { points, caption } = VIEWS[view];

  return (
    <figure className="trend">
      <div className="view-switch" role="group" aria-label="Chart view">
        {Object.entries(VIEWS).map(([key, item]) => (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            onClick={() => setView(key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 400 280" role="img" aria-label={`Illustration. ${caption}`}>
        {[56, 112, 168, 224].map((y) => (
          <line key={y} className="trend-grid" x1="0" x2="400" y1={y} y2={y} />
        ))}
        {[80, 160, 240, 320].map((x) => (
          <line key={x} className="trend-grid" y1="0" y2="280" x1={x} x2={x} />
        ))}
        {points.map(([x, y], index) => (
          <circle
            key={index}
            className="trend-point"
            r="6"
            style={{ transform: `translate(${x}px, ${y}px)` }}
          />
        ))}
        <path
          className={view === "pattern" ? "trend-line" : "trend-line hidden"}
          d="M20 238 L382 66"
          pathLength="1"
        />
      </svg>

      <figcaption aria-live="polite">{caption}</figcaption>
    </figure>
  );
}

export default HeroChart;
