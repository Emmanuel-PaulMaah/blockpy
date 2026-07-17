export type AppHealth = {
  status: "ready";
  app: "blockpy";
};

export function getAppHealth(): AppHealth {
  return {
    status: "ready",
    app: "blockpy",
  };
}
