/**
 * Next.js instrumentation. Runs once when the Node server starts.
 * Registers cron jobs when CRON_RUN_IN_PROCESS=1 (e.g. self-hosted).
 * For Vercel/serverless, use API routes /api/cron/* with external cron instead.
 */
export async function register() {
  if (process.env.CRON_RUN_IN_PROCESS !== "1") return;

  try {
    const cron = await import("node-cron");
    const { runCartReminder } = await import("@/lib/cron/cartReminder");
    const { runDailyAnalytics } = await import("@/lib/cron/analytics");

    cron.schedule("0 * * * *", () => {
      runCartReminder().catch((err) =>
        console.error("[instrumentation] cartReminder:", err)
      );
    });
    cron.schedule("0 2 * * *", () => {
      runDailyAnalytics().catch((err) =>
        console.error("[instrumentation] analytics:", err)
      );
    });
  } catch {
    // node-cron or cron modules may be unavailable
  }
}
