import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:4018";
async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN ?? "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));

async function open(path: string, title: string) {
  const response = await page.goto(`${baseUrl}${path}`, { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, `${path} should return HTTP 200`);
  const heading = page.locator(".mobile-page-title");
  await heading.waitFor({ state: "visible", timeout: 15_000 });
  assert.equal((await heading.textContent())?.trim(), title, `${path} should render the expected page title`);
}

async function confirmNextDialog() {
  page.once("dialog", (dialog) => void dialog.accept());
}

try {
  const routes = [
    ["/", "Overview"],
    ["/sources", "Sources"],
    ["/destinations", "Destinations"],
    ["/events", "Event debugger"],
    ["/tracking-plans", "Tracking plans"],
    ["/routing", "Routing & transforms"],
    ["/connections", "Connections"],
    ["/settings", "Workspace settings"],
  ] as const;
  for (const [path, title] of routes) await open(path, title);

  await open("/events", "Event debugger");
  const eventSearch = page.getByRole("textbox", { name: "Search events and properties" });
  await eventSearch.fill("Order Completed");
  await eventSearch.press("Enter");
  await page.getByText("Showing 2 of 12 fixture events").waitFor();
  assert.equal(await page.locator(".event-stream-row").count(), 2, "event search should filter the fixture stream");
  await eventSearch.fill("");
  await eventSearch.press("Enter");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByLabel("Filter by event").selectOption("Signed Up");
  await page.waitForFunction(() => document.querySelectorAll(".event-stream-row").length === 2);
  assert.equal(await page.locator(".event-stream-row").count(), 2, "event filter should narrow fixture events");

  await open("/tracking-plans", "Tracking plans");
  await page.getByRole("button", { name: "Add tracking plan" }).click();
  await page.getByLabel("Plan name").fill("QA Smoke Plan");
  await page.getByLabel("Description", { exact: true }).fill("Browser verification plan");
  await page.getByLabel("Event name", { exact: true }).fill("Smoke Ping");
  await page.getByLabel("Event description", { exact: true }).fill("A local schema validation event");
  await page.getByLabel(/^Properties/).fill("tenant_id:string:required, count:number");
  await page.getByRole("button", { name: "Create plan" }).click();
  await page.getByRole("heading", { name: "QA Smoke Plan" }).waitFor();
  await page.getByRole("button", { name: "Validate sample" }).click();
  await page.getByRole("button", { name: "Validate payload" }).click();
  await page.getByText("Payload matches this schema").waitFor();
  await page.getByLabel("Sample properties").fill("{}");
  await page.getByRole("button", { name: "Validate payload" }).click();
  await page.getByText("Payload needs attention").waitFor();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await confirmNextDialog();
  await page.getByRole("button", { name: "Delete tracking plan" }).click();
  await page.getByRole("heading", { name: "Commerce events" }).waitFor();

  await open("/sources", "Sources");
  await page.getByRole("button", { name: "Add source" }).click();
  await page.getByLabel("Source name").fill("QA Smoke Source");
  await page.getByLabel("Source type").selectOption("server");
  await page.getByRole("button", { name: "Create source" }).click();
  await page.getByRole("heading", { name: "QA Smoke Source" }).waitFor();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "QA Smoke Source" }).waitFor();
  const sourceRecord = await page.evaluate(async () => {
    const response = await fetch("/api/sources");
    const result = await response.json();
    return result.data.find((source: { name: string }) => source.name === "QA Smoke Source");
  });
  assert.ok(sourceRecord, "created source should persist after a reload");
  await page.getByRole("switch", { name: "Disable QA Smoke Source" }).click();
  await page.getByRole("switch", { name: "Enable QA Smoke Source" }).waitFor();
  await page.getByRole("button", { name: "Rename QA Smoke Source" }).click();
  await page.getByLabel("Source name").fill("QA Smoke Source Renamed");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("heading", { name: "QA Smoke Source Renamed" }).waitFor();
  await confirmNextDialog();
  await page.getByRole("button", { name: "Delete QA Smoke Source Renamed" }).click();
  await page.getByRole("heading", { name: "QA Smoke Source Renamed" }).waitFor({ state: "detached" });

  await open("/destinations", "Destinations");
  await page.getByRole("button", { name: "Add destination" }).click();
  await page.getByLabel("Destination name").fill("QA Smoke Destination");
  await page.getByLabel("Destination category").selectOption("analytics");
  await page.getByRole("checkbox").first().waitFor();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Create destination" }).click();
  await page.getByRole("heading", { name: "QA Smoke Destination" }).waitFor();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "QA Smoke Destination" }).waitFor();
  const destinationRecord = await page.evaluate(async () => {
    const response = await fetch("/api/destinations");
    const result = await response.json();
    return result.data.find((destination: { name: string }) => destination.name === "QA Smoke Destination");
  });
  assert.ok(destinationRecord, "created destination should persist after a reload");
  assert.ok(destinationRecord.sourceIds.length > 0, "source mapping should persist");
  await page.getByRole("switch", { name: "Disable QA Smoke Destination" }).click();
  await page.getByRole("switch", { name: "Enable QA Smoke Destination" }).waitFor();
  await page.getByRole("button", { name: "Edit QA Smoke Destination" }).click();
  await page.getByLabel("Destination name").fill("QA Smoke Destination Renamed");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("heading", { name: "QA Smoke Destination Renamed" }).waitFor();
  await confirmNextDialog();
  await page.getByRole("button", { name: "Delete QA Smoke Destination Renamed" }).click();
  await page.getByRole("heading", { name: "QA Smoke Destination Renamed" }).waitFor({ state: "detached" });

  await open("/routing", "Routing & transforms");
  await page.getByRole("button", { name: "Create rule" }).click();
  await page.getByLabel("Rule name").fill("QA Smoke Route");
  await page.locator('select[name="sourceId"]').selectOption("src_web");
  await page.getByLabel("Event name").fill("Smoke Ping");
  await page.getByLabel("Property", { exact: true }).fill("count");
  await page.getByLabel("Operator").selectOption("greater_than");
  await page.getByLabel("Value").fill("0");
  await page.getByLabel(/BigQuery/).check();
  await page.getByLabel("Property mappings").fill("tenant_id:tenant_id");
  await page.locator(".modal").getByRole("button", { name: "Create rule" }).click();
  await page.getByText("QA Smoke Route", { exact: true }).waitFor();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByText("QA Smoke Route", { exact: true }).waitFor();
  await page.getByRole("switch", { name: "Disable QA Smoke Route" }).click();
  await page.getByRole("switch", { name: "Enable QA Smoke Route" }).waitFor();
  await page.getByRole("button", { name: "Edit QA Smoke Route" }).click();
  await page.getByLabel("Rule name").fill("QA Smoke Route Renamed");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("QA Smoke Route Renamed", { exact: true }).waitFor();
  await confirmNextDialog();
  await page.getByRole("button", { name: "Delete QA Smoke Route Renamed" }).click();
  await page.getByText("QA Smoke Route Renamed", { exact: true }).waitFor({ state: "detached" });

  await open("/settings", "Workspace settings");
  const originalConfig = await page.evaluate(async () => {
    const response = await fetch("/api/config");
    return (await response.json()).data;
  });
  const sampleRate = page.getByRole("slider", { name: "Event sample rate" });
  await sampleRate.focus();
  await sampleRate.press("ArrowLeft");
  const updatedRate = Number(await sampleRate.inputValue());
  assert.notEqual(updatedRate, originalConfig.sampleRate, "sample rate should change before save");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Settings saved to MongoDB").waitFor();
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal(Number(await page.getByRole("slider", { name: "Event sample rate" }).inputValue()), updatedRate, "configuration should persist after reload");
  await page.evaluate(async (sampleRateValue) => {
    await fetch("/api/config", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sampleRate: sampleRateValue }),
    });
  }, originalConfig.sampleRate);

  assert.deepEqual(runtimeErrors, [], `browser runtime errors: ${runtimeErrors.join("; ")}`);
  console.log("Browser smoke passed: 8 routes, event search/filter, schema validation, source/destination/rule CRUD, and Mongo persistence.");
} finally {
  await browser.close();
}
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
