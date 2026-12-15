export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.PORTFOLIO_SCHEDULER !== "off") {
    const { startScheduler } = await import("./lib/scheduler");
    startScheduler();
  }
}
