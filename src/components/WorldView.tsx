import React, { useEffect, useMemo, useState } from "react";
import { Stage, Layer, Rect, Circle, RegularPolygon } from "react-konva";
import type { LevelSpec, Direction } from "../types";

function dirAngle(d: Direction) {
  return { N: 0, E: 90, S: 180, W: 270 }[d];
}

type Props = { level: LevelSpec; log: any[] };

export default function WorldView({ level, log }: Props) {
  const [frame, setFrame] = useState(0);
  const size = 480;
  const cell = Math.floor(size / Math.max(level.world.rows, level.world.cols));
  const pad = 20;
  const w = cell * level.world.cols;
  const h = cell * level.world.rows;

  const frames = useMemo(() => {
    // start frame
    const start = {
      row: level.world.start.row,
      col: level.world.start.col,
      dir: level.world.start.dir,
      delivered: [] as string[],
    };
    const f = [start];
    for (const step of log || []) {
      const prev = f[f.length - 1];
      if (step.type === "move") {
        const n = { ...prev };
        if (n.dir === "N") n.row -= 1;
        if (n.dir === "S") n.row += 1;
        if (n.dir === "E") n.col += 1;
        if (n.dir === "W") n.col -= 1;
        f.push(n);
      } else if (step.type === "turn") {
        const order: Direction[] = ["N", "E", "S", "W"];
        const idx = order.indexOf(prev.dir as Direction);
        const dir =
          step.direction === "right"
            ? order[(idx + 1) % 4]
            : order[(idx + 3) % 4];
        f.push({ ...prev, dir });
      } else if (step.type === "deliver") {
        const tag = `${prev.row},${prev.col}`;
        const delivered = Array.from(new Set([...(prev.delivered || []), tag]));
        f.push({ ...prev, delivered });
      }
    }
    return f;
  }, [JSON.stringify(log), level.id]);

  useEffect(() => {
    setFrame(0);
    if (!log || log.length === 0) return;
    let i = 0;
    const t = setInterval(() => {
      i++;
      setFrame(Math.min(i, frames.length - 1));
      if (i >= frames.length - 1) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, [JSON.stringify(log), level.id]);

  const fr = frames[frame] || {
    row: level.world.start.row,
    col: level.world.start.col,
    dir: level.world.start.dir,
    delivered: [] as string[],
  };

  return (
    <Stage width={w + pad * 2} height={h + pad * 2}>
      <Layer x={pad} y={pad}>
        {/* grid */}
        {[...Array(level.world.rows)].map((_, r) =>
          [...Array(level.world.cols)].map((_, c) => (
            <Rect
              key={`${r}-${c}`}
              x={c * cell}
              y={r * cell}
              width={cell}
              height={cell}
              stroke="#ddd"
            />
          )),
        )}

        {/* deliveries */}
        {level.world.deliveries.map((d, i) => {
          const x = d.col * cell + cell / 2;
          const y = d.row * cell + cell / 2;
          const delivered = (fr as any).delivered?.includes(
            `${d.row},${d.col}`,
          );
          return (
            <Circle
              key={i}
              x={x}
              y={y}
              radius={cell * 0.18}
              fill={delivered ? "#29c759" : "#88e788"}
              stroke="#3c8f3c"
            />
          );
        })}

        {/* robot */}
        <RegularPolygon
          x={fr.col * cell + cell / 2}
          y={fr.row * cell + cell / 2}
          sides={3}
          radius={cell * 0.35}
          rotation={dirAngle(fr.dir as Direction) + 90}
          fill="#4C6FFF"
        />
      </Layer>
    </Stage>
  );
}
