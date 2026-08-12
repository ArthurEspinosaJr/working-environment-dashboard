import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import test from "node:test";

const root = new URL("../", import.meta.url);
const expectedRootEntries = [
  ".nojekyll",
  "DESIGN.md",
  "README.md",
  "dashboard-artifact.html",
  "index.html",
  "tests",
];

const [shell, dashboard] = await Promise.all([
  fs.readFile(new URL("index.html", root), "utf8"),
  fs.readFile(new URL("dashboard-artifact.html", root), "utf8"),
]);

function readEmbeddedArtifact(html) {
  const match = html.match(
    /<template id="data-analytics-portable-artifact-payload-source" data-compression="gzip-base64">\s*([^<]+?)\s*<\/template>/,
  );
  assert.ok(match, "portable artifact payload is present");
  return JSON.parse(gunzipSync(Buffer.from(match[1].replace(/\s+/g, ""), "base64")).toString("utf8"));
}

test("contains only the approved public website files", async () => {
  const entries = (await fs.readdir(root)).filter((entry) => entry !== ".git").sort();
  assert.deepEqual(entries, expectedRootEntries);

  for (const privateFile of [
    "building_comfort_data.csv",
    "reviewed_source_rows.json",
    "artifact.json",
    "build-artifact.mjs",
    "comfort_dashboard_professional_linked.html",
  ]) {
    await assert.rejects(fs.access(new URL(privateFile, root)));
  }
});

test("keeps the landing page functional without external dependencies", () => {
  assert.match(shell, /<iframe[^>]+src="\.\/dashboard-artifact\.html"/);
  assert.match(shell, /href="\.\/dashboard-artifact\.html"[^>]+target="_blank"/);
  assert.match(shell, /Public date-level views begin 16 May/);
  assert.doesNotMatch(shell, /15 May/);
  assert.doesNotMatch(shell, /(?:src|href)=["']https?:/i);
});

test("embeds aggregate datasets only", () => {
  const artifact = readEmbeddedArtifact(dashboard);
  assert.deepEqual(Object.keys(artifact.snapshot.datasets).sort(), [
    "daily",
    "hourly",
    "noise_distribution",
    "overview",
    "pmv_composition",
    "quality",
    "selected_insights",
    "temperature_profile",
  ]);
  assert.equal(artifact.snapshot.datasets.sample_readings, undefined);
  assert.ok(artifact.manifest.tables.every((table) => table.dataset !== "sample_readings"));
  assert.ok(artifact.manifest.blocks.every((block) => block.tableId !== "sample_readings"));
  assert.ok(
    artifact.manifest.filters.every((filter) =>
      filter.targets.every((target) => target.dataset !== "sample_readings"),
    ),
  );

  const readingCounts = [];
  for (const rows of Object.values(artifact.snapshot.datasets)) {
    for (const row of rows) {
      assert.equal(Object.hasOwn(row, "timestamp"), false);
      assert.equal(Object.hasOwn(row, "floor_level"), false);
      assert.equal(Object.hasOwn(row, "zone_id"), false);
      assert.doesNotMatch(String(row.scope ?? ""), /15 May 2019/);
      assert.notEqual(row.date, "2019-05-15");
      if (Number.isFinite(row.reading_count)) readingCounts.push(row.reading_count);
    }
  }

  assert.equal(Math.min(...readingCounts), 11);
  assert.ok(readingCounts.every((count) => count >= 10));

  for (const datasetId of ["hourly", "temperature_profile", "pmv_composition"]) {
    assert.equal(
      artifact.snapshot.datasets[datasetId].some(
        (row) => row.scope.startsWith("16 May 2019") && row.hour === 12,
      ),
      false,
    );
  }
});

test("keeps low-n dates and timestamp-level fields out of the fallback and payload", () => {
  const artifact = readEmbeddedArtifact(dashboard);
  const fallbackEnd = dashboard.indexOf(
    '<template id="data-analytics-portable-artifact-payload-source"',
  );
  const fallback = dashboard.slice(0, fallbackEnd);

  assert.doesNotMatch(fallback, /15 May 2019|2019-05-15|\btimestamp\b/i);
  assert.doesNotMatch(JSON.stringify(artifact), /"timestamp"\s*:/i);
  assert.doesNotMatch(JSON.stringify(artifact.snapshot.datasets), /15 May 2019|2019-05-15/);
});
