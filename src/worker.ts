import { NativeConnection, Worker } from "@temporalio/worker";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import * as activities from "./activities/hotel-activities.js";

async function runWorker(): Promise<void> {
  const connection = await NativeConnection.connect({
    address: config.temporalAddress,
  });
  const worker = await Worker.create({
    connection,
    namespace: config.temporalNamespace,
    taskQueue: config.temporalTaskQueue,
    workflowsPath: fileURLToPath(
      new URL("./workflows/hotel-workflow.js", import.meta.url),
    ),
    activities,
  });
  console.log(`Temporal worker listening on task queue "${config.temporalTaskQueue}"`);
  await worker.run();
}

runWorker().catch((error: unknown) => {
  console.error("Temporal worker failed", error);
  process.exitCode = 1;
});
