import { Circle, Layer, Rect, RegularPolygon, Stage, Text } from "react-konva";

import type { Direction, WorldDefinition, WorldState } from "../content/types";

type Props = {
  world: WorldDefinition;
  state: WorldState;
};

const directionAngles: Record<Direction, number> = {
  north: 0,
  east: 90,
  south: 180,
  west: 270,
};

export default function WorldView({ world, state }: Props) {
  const availableWidth = 480;
  const padding = 24;

  const cellSize = Math.floor(
    availableWidth / Math.max(world.width, world.height),
  );

  const width = world.width * cellSize;
  const height = world.height * cellSize;

  const robot = Object.values(state.entities).find(
    (entity) => entity.type === "robot",
  );

  const packages = Object.values(state.entities).filter(
    (entity) => entity.type === "package",
  );

  const obstacles = Object.values(state.entities).filter(
    (entity) => entity.type === "obstacle",
  );

  return (
    <div className="world-shell">
      <Stage width={width + padding * 2} height={height + padding * 2}>
        <Layer x={padding} y={padding}>
          {Array.from({
            length: world.height,
          }).map((_, y) =>
            Array.from({
              length: world.width,
            }).map((__, x) => {
              const tile = world.tiles.find(
                (candidate) =>
                  candidate.position.x === x && candidate.position.y === y,
              );

              return (
                <Rect
                  key={`${x}-${y}`}
                  x={x * cellSize}
                  y={y * cellSize}
                  width={cellSize}
                  height={cellSize}
                  stroke="#d5d9e2"
                  fill={
                    tile?.type === "goal"
                      ? "#dcfce7"
                      : tile?.type === "wall"
                        ? "#475569"
                        : tile?.type === "hazard"
                          ? "#fee2e2"
                          : "#ffffff"
                  }
                />
              );
            }),
          )}

          {world.objectives.map((objective) => {
            const destination = objective.destination;

            return (
              <Circle
                key={objective.id}
                x={destination.x * cellSize + cellSize / 2}
                y={destination.y * cellSize + cellSize / 2}
                radius={cellSize * 0.2}
                fill="#86efac"
                stroke="#16a34a"
                dash={[5, 4]}
              />
            );
          })}

          {obstacles.map((obstacle) => (
            <Rect
              key={obstacle.id}
              x={obstacle.position.x * cellSize + cellSize * 0.15}
              y={obstacle.position.y * cellSize + cellSize * 0.15}
              width={cellSize * 0.7}
              height={cellSize * 0.7}
              fill="#64748b"
              cornerRadius={6}
            />
          ))}

          {packages.map((packageEntity) => (
            <Rect
              key={packageEntity.id}
              x={packageEntity.position.x * cellSize + cellSize * 0.3}
              y={packageEntity.position.y * cellSize + cellSize * 0.3}
              width={cellSize * 0.4}
              height={cellSize * 0.4}
              fill={packageEntity.delivered ? "#22c55e" : "#f59e0b"}
              stroke="#92400e"
              cornerRadius={4}
            />
          ))}

          {robot && robot.direction && (
            <RegularPolygon
              x={robot.position.x * cellSize + cellSize / 2}
              y={robot.position.y * cellSize + cellSize / 2}
              sides={3}
              radius={cellSize * 0.32}
              rotation={directionAngles[robot.direction] + 90}
              fill="#4f46e5"
            />
          )}

          <Text
            x={0}
            y={height + 8}
            text={`Tick ${state.tick} · ${state.status}`}
            fontSize={13}
            fill="#475569"
          />
        </Layer>
      </Stage>
    </div>
  );
}
