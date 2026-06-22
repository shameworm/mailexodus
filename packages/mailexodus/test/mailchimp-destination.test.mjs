import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPlaybook, dryRunMigration, getProviderInfo } from "../dist/index.js";

test("Mailchimp destination coverage exposes import limits", () => {
  const mailchimp = getProviderInfo("mailchimp");

  assert.ok(mailchimp.destinationCoverage.canImport.includes("subscribers"));
  assert.ok(mailchimp.destinationCoverage.canImport.includes("templates"));
  assert.ok(mailchimp.destinationCoverage.needsReview.includes("segments"));
  assert.ok(mailchimp.destinationCoverage.needsReview.includes("suppressions"));
  assert.ok(mailchimp.destinationCoverage.cannotImport.includes("automations"));
});

test("Klaviyo to Mailchimp playbook excludes blocked automation writes", () => {
  const playbook = buildPlaybook("klaviyo", "mailchimp");
  const groups = playbook.steps.map((step) => step.group);

  assert.equal(playbook.summary.includes("7 object types"), true);
  assert.equal(groups.includes("automations"), false);
  assert.equal(
    playbook.cannotMigrate.includes("Mailchimp cannot import automations through its exposed API."),
    true,
  );
});

test("Klaviyo to Mailchimp dry run skips Mailchimp automation import", () => {
  const dryRun = dryRunMigration({ from: "klaviyo", to: "mailchimp" });

  assert.equal(dryRun.ok, true);
  assert.equal(dryRun.manifest.report.moved.some((item) => item.startsWith("automations:")), false);
  assert.equal(dryRun.manifest.report.partial.includes("segments"), true);
  assert.equal(dryRun.manifest.report.partial.includes("suppressions"), true);
  assert.equal(
    dryRun.manifest.report.skipped.includes(
      "Mailchimp cannot import automations through its exposed API.",
    ),
    true,
  );
});
