import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildPlaybook,
  buildRouteReference,
  dryRunMigration,
  getProviderInfo,
  listAdapters,
  planMigration,
  providerCoverage,
} from "../dist/index.js";

const canonicalGroups = [
  "subscribers",
  "lists",
  "tags",
  "segments",
  "custom fields",
  "suppressions",
  "campaigns",
  "templates",
  "automations",
];
const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("Mailchimp destination coverage exposes import limits", () => {
  const mailchimp = getProviderInfo("mailchimp");

  assert.ok(mailchimp.destinationCoverage.canImport.includes("subscribers"));
  assert.ok(mailchimp.destinationCoverage.canImport.includes("templates"));
  assert.ok(mailchimp.destinationCoverage.needsReview.includes("segments"));
  assert.ok(mailchimp.destinationCoverage.needsReview.includes("suppressions"));
  assert.ok(mailchimp.destinationCoverage.needsReview.includes("templates"));
  assert.ok(mailchimp.destinationCoverage.cannotImport.includes("automations"));
});

test("Klaviyo to Mailchimp playbook excludes blocked automation writes", () => {
  const playbook = buildPlaybook("klaviyo", "mailchimp");
  const groups = playbook.steps.map((step) => step.group);
  const subscriberReference = playbook.routeReference.objectReferences.find(
    (item) => item.group === "subscribers",
  );
  const automationReference = playbook.routeReference.blocked.find((item) => item.group === "automations");

  assert.equal(playbook.summary.includes("7 object types"), true);
  assert.equal(groups.includes("automations"), false);
  assert.equal(groups.includes("tags"), false);
  assert.ok(subscriberReference);
  assert.ok(automationReference);
  assert.ok(subscriberReference.source.read.some((endpoint) => endpoint.path.includes("/api/profiles")));
  assert.ok(subscriberReference.destination.write.some((endpoint) => endpoint.path.includes("/members/{subscriber_hash}")));
  assert.equal(automationReference.support, "blocked");
  assert.ok(automationReference.destination.write.every((endpoint) => !endpoint.path.includes("automations")));
  assert.equal(
    playbook.cannotMigrate.includes("Mailchimp cannot import automations through its exposed API."),
    true,
  );
  assert.equal(playbook.cannotMigrate.includes("tags"), true);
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

test("Klaviyo to Mailchimp plan returns endpoint-level route reference", () => {
  const plan = planMigration({ from: "klaviyo", to: "mailchimp" });
  const reference = buildRouteReference(plan.source, plan.destination);
  const campaign = plan.routeReference.objectReferences.find((item) => item.group === "campaigns");
  const templates = reference.objectReferences.find((item) => item.group === "templates");

  assert.equal(plan.routeReference.lastVerified, "2026-06-22");
  assert.ok(campaign);
  assert.ok(templates);
  assert.ok(campaign.source.read.some((endpoint) => endpoint.path.includes("/api/campaigns")));
  assert.ok(campaign.destination.write.some((endpoint) => endpoint.path === "/campaigns/{campaign_id}/content"));
  assert.ok(templates.destination.write.some((endpoint) => endpoint.path === "/templates"));
  assert.equal(plan.routeReference.objectReferences.some((item) => item.group === "tags"), false);
});

test("Sequenzy is a readable source but standalone suppressions are not claimed", () => {
  const adapter = listAdapters().find((item) => item.slug === "sequenzy");
  const sequenzy = getProviderInfo("sequenzy");
  const plan = planMigration({ from: "sequenzy", to: "mailchimp" });
  const dryRun = dryRunMigration({ from: "sequenzy", to: "mailchimp" });

  assert.equal(adapter?.read, true);
  assert.ok(plan.source.coverage.canMigrate.includes("subscribers"));
  assert.equal(sequenzy.coverage.canMigrate.includes("suppressions"), false);
  assert.equal(sequenzy.coverage.cannotMigrate.includes("suppressions"), true);
  assert.equal(dryRun.manifest.report.skipped.includes("suppressions"), true);
});

test("Brevo automations are explicit manual coverage, not clean migrate", () => {
  const brevo = getProviderInfo("brevo");
  const reference = buildRouteReference(brevo, getProviderInfo("sequenzy"));
  const dryRun = dryRunMigration({ from: "brevo", to: "sequenzy" });

  assert.equal(brevo.coverage.canMigrate.includes("automations"), false);
  assert.equal(brevo.coverage.cannotMigrate.includes("automations"), true);
  assert.equal(reference.objectReferences.some((item) => item.group === "automations"), false);
  assert.equal(dryRun.manifest.report.skipped.includes("automations"), true);
});

test("Loops routes expose corrected endpoints and mark partial objects for review", () => {
  const loops = getProviderInfo("loops");
  const reference = buildRouteReference(loops, getProviderInfo("sequenzy"));
  const destinationReference = buildRouteReference(getProviderInfo("mailchimp"), loops);
  const playbook = buildPlaybook("loops", "sequenzy");
  const dryRun = dryRunMigration({ from: "loops", to: "sequenzy" });
  const segment = reference.objectReferences.find((item) => item.group === "segments");
  const customFields = reference.objectReferences.find((item) => item.group === "custom fields");
  const template = reference.objectReferences.find((item) => item.group === "templates");
  const destinationSubscriber = destinationReference.objectReferences.find((item) => item.group === "subscribers");
  const destinationLists = destinationReference.blocked.find((item) => item.group === "lists");
  const reviewSteps = new Set(playbook.steps.filter((step) => step.action === "review").map((step) => step.group));

  assert.ok(segment);
  assert.equal(segment.support, "review");
  assert.ok(customFields);
  assert.equal(customFields.support, "review");
  assert.ok(segment.source.read.some((endpoint) => endpoint.path.includes("/v1/audience-segments?perPage=10")));
  assert.ok(template?.source.read.some((endpoint) => endpoint.path.includes("/v1/transactional-emails?perPage=10")));
  assert.equal(loops.coverage.canMigrate.includes("subscribers"), false);
  assert.equal(loops.destinationCoverage.canImport.includes("subscribers"), true);
  assert.equal(loops.destinationCoverage.canImport.includes("lists"), false);
  assert.equal(loops.destinationCoverage.cannotImport.includes("lists"), true);
  assert.equal(loops.destinationCoverage.canImport.includes("segments"), false);
  assert.equal(destinationSubscriber?.support, "migrate");
  assert.ok(destinationSubscriber?.destination.write.some((endpoint) => endpoint.path === "/v1/contacts/create"));
  assert.ok(destinationSubscriber?.destination.write.some((endpoint) => endpoint.path === "/v1/contacts/update"));
  assert.equal(destinationLists?.support, "blocked");
  assert.equal(destinationLists?.destination.write.length, 0);
  assert.equal(reviewSteps.has("segments"), true);
  assert.equal(reviewSteps.has("custom fields"), true);
  assert.equal(reviewSteps.has("campaigns"), true);
  assert.equal(reviewSteps.has("templates"), true);
  assert.equal(dryRun.manifest.report.partial.includes("segments"), true);
  assert.equal(dryRun.manifest.report.partial.includes("custom fields"), true);
  assert.equal(dryRun.manifest.report.partial.includes("campaigns"), true);
  assert.equal(dryRun.manifest.report.partial.includes("templates"), true);
});

test("Blocked destination groups are not duplicated in dry-run partial", () => {
  const dryRun = dryRunMigration({ from: "loops", to: "mailerlite" });

  assert.equal(dryRun.manifest.report.skipped.some((item) => String(item).includes("templates")), true);
  assert.equal(dryRun.manifest.report.partial.includes("templates"), false);
});

test("Automation-capable routes are review scoped instead of clean moved", () => {
  const routes = [
    ["mailchimp", "klaviyo"],
    ["mailchimp", "sequenzy"],
    ["klaviyo", "sequenzy"],
    ["mailerlite", "klaviyo"],
    ["sequenzy", "mailerlite"],
  ];

  for (const [from, to] of routes) {
    const playbook = buildPlaybook(from, to);
    const dryRun = dryRunMigration({ from, to });
    const automationStep = playbook.steps.find((step) => step.group === "automations");

    assert.equal(automationStep?.action, "review", `${from}->${to} automations should be review`);
    assert.equal(dryRun.manifest.report.partial.includes("automations"), true, `${from}->${to} dry-run should partial automations`);
    assert.equal(
      dryRun.manifest.report.moved.some((item) => item.startsWith("automations:")),
      false,
      `${from}->${to} dry-run should not move automations cleanly`,
    );
  }
});

test("Sequenzy destination suppressions are review scoped", () => {
  const playbook = buildPlaybook("mailchimp", "sequenzy");
  const dryRun = dryRunMigration({ from: "mailchimp", to: "sequenzy" });
  const suppressionStep = playbook.steps.find((step) => step.group === "suppressions");

  assert.equal(suppressionStep?.action, "review");
  assert.equal(dryRun.manifest.report.partial.includes("suppressions"), true);
  assert.equal(dryRun.manifest.report.moved.some((item) => item.startsWith("suppressions:")), false);
});

test("Sequenzy automation writes require MCP sequence tools for timing", () => {
  const reference = buildRouteReference(getProviderInfo("klaviyo"), getProviderInfo("sequenzy"));
  const automationReference = reference.objectReferences.find((item) => item.group === "automations");

  assert.equal(automationReference?.support, "review");
  assert.ok(automationReference.destination.write.some((endpoint) => endpoint.path === "create_sequence"));
  assert.ok(automationReference.destination.write.some((endpoint) => endpoint.path === "insert_sequence_step"));
  assert.equal(
    automationReference.destination.write.some((endpoint) => endpoint.path === "/api/v1/sequences"),
    false,
  );
  assert.ok(
    automationReference.destination.notes.some((item) => item.includes("raw REST sequence creation is email-only")),
  );
  assert.ok(
    automationReference.destination.write.some((endpoint) =>
      endpoint.notes?.some((item) => item.includes("raw REST sequence creation does not preserve delays")),
    ),
  );
});

test("MailerLite destination suppressions are review scoped", () => {
  const playbook = buildPlaybook("brevo", "mailerlite");
  const dryRun = dryRunMigration({ from: "brevo", to: "mailerlite" });
  const suppressionStep = playbook.steps.find((step) => step.group === "suppressions");

  assert.equal(suppressionStep?.action, "review");
  assert.equal(dryRun.manifest.report.partial.includes("suppressions"), true);
  assert.equal(dryRun.manifest.report.moved.some((item) => item.startsWith("suppressions:")), false);
});

test("Content routes with provider-specific payloads are review scoped", () => {
  const routes = [
    ["mailchimp", "klaviyo", "campaigns"],
    ["mailchimp", "klaviyo", "templates"],
    ["brevo", "sequenzy", "campaigns"],
    ["klaviyo", "sequenzy", "campaigns"],
    ["mailerlite", "sequenzy", "campaigns"],
    ["klaviyo", "brevo", "templates"],
    ["sequenzy", "mailchimp", "templates"],
    ["mailerlite", "sequenzy", "automations"],
  ];

  for (const [from, to, group] of routes) {
    const playbook = buildPlaybook(from, to);
    const dryRun = dryRunMigration({ from, to });
    const step = playbook.steps.find((item) => item.group === group);

    assert.equal(step?.action, "review", `${from}->${to} ${group} should be review`);
    assert.equal(dryRun.manifest.report.partial.includes(group), true, `${from}->${to} dry-run should partial ${group}`);
    assert.equal(
      dryRun.manifest.report.moved.some((item) => item.startsWith(`${group}:`)),
      false,
      `${from}->${to} dry-run should not move ${group} cleanly`,
    );
  }
});

test("CLI migrate --dry-run returns a dry-run manifest instead of a guide", () => {
  const output = execFileSync(
    process.execPath,
    [resolve(packageRoot, "bin/mailexodus.js"), "migrate", "--from", "klaviyo", "--to", "mailchimp", "--dry-run"],
    { encoding: "utf8" },
  );
  const parsed = JSON.parse(output);

  assert.equal(parsed.mode, "dry-run");
  assert.equal(parsed.manifest.report.moved.some((item) => item.startsWith("automations:")), false);
  assert.equal(parsed.note, undefined);
});

test("Every canonical provider source group has endpoint-level read references", () => {
  const sequenzy = getProviderInfo("sequenzy");

  for (const provider of providerCoverage) {
    const sourceGroups = provider.supportedGroups.filter((group) => canonicalGroups.includes(group));
    const reference = buildRouteReference(provider, sequenzy);
    const objects = [...reference.objectReferences, ...reference.blocked];

    for (const group of sourceGroups) {
      const object = objects.find((item) => item.group === group);
      assert.ok(object, `${provider.slug} missing object reference for ${group}`);
      assert.ok(object.source.read.length > 0, `${provider.slug} missing source read endpoint for ${group}`);
    }
  }
});

test("Every canonical provider destination group has endpoint-level write references", () => {
  const fullSource = getProviderInfo("mailchimp");

  for (const provider of providerCoverage) {
    if (provider.slug === "other") continue;
    const destinationGroups = provider.destinationGroups ?? provider.supportedGroups;
    const reference = buildRouteReference(fullSource, provider);
    const objects = [...reference.objectReferences, ...reference.blocked];

    for (const group of destinationGroups.filter((item) => canonicalGroups.includes(item))) {
      const object = objects.find((item) => item.group === group);
      assert.ok(object, `${provider.slug} missing object reference for destination ${group}`);
      assert.ok(
        object.destination.write.length > 0,
        `${provider.slug} missing destination write endpoint for ${group}`,
      );
    }
  }
});
