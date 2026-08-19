import React, { useEffect, useState } from "react";
import { geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import landTopology from "world-atlas/land-110m.json";

const SIZE = 300;
// 유럽 · 아시아 · 아프리카가 함께 보이도록 시점 회전 (경도 60°E, 위도 25°N 중심)
const ROTATE = [-60, -25, 0];

export default function GlobeGraphic({ className = "" }) {
  const [dots, setDots] = useState([]);

  useEffect(() => {
    const land = feature(landTopology, landTopology.objects.land);
    const projection = geoOrthographic()
      .scale(SIZE / 2 - 6)
      .translate([SIZE / 2, SIZE / 2])
      .rotate(ROTATE)
      .clipAngle(90);

    // 실제 대륙 모양을 캔버스에 그린 뒤, 픽셀(알파값)을 격자로 샘플링해 도트 좌표를 뽑아낸다.
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    const path = geoPath(projection, ctx);

    ctx.beginPath();
    path(land);
    ctx.fillStyle = "#000";
    ctx.fill();

    const imageData = ctx.getImageData(0, 0, SIZE, SIZE).data;
    const spacing = 6;
    const result = [];
    for (let y = 3; y < SIZE; y += spacing) {
      for (let x = 3; x < SIZE; x += spacing) {
        const alpha = imageData[(y * SIZE + x) * 4 + 3];
        if (alpha > 128) result.push([x, y]);
      }
    }
    setDots(result);
  }, []);

  const r = SIZE / 2 - 6;

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className={className} fill="none">
      <defs>
        <radialGradient id="globeShade" cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#F3F1FF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#F3F1FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={SIZE / 2} cy={SIZE / 2} r={r} fill="url(#globeShade)" />

      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.7" fill="#8C7CF0" opacity="0.85" />
      ))}

      <circle cx={SIZE / 2} cy={SIZE / 2} r={r} stroke="#D3CBFF" strokeWidth="1.2" strokeDasharray="1 4" opacity="0.7" />
    </svg>
  );
}
