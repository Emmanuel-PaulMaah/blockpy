export type Direction = "N" | "E" | "S" | "W";

export interface LevelWorld {
  rows: number;
  cols: number;
  start: { row: number; col: number; dir: Direction };
  deliveries: Array<{ row: number; col: number }>;
}

export interface LevelSpec {
  id: string;
  title: string;
  description?: string;
  allowedBlocks: string[];
  world: LevelWorld;
  starterWorkspaceXml?: string;
}

export interface RunResult {
  passed: boolean;
  delivered: number;
  total: number;
  log: any[];
  messages: string[];
  error?: string;
}
