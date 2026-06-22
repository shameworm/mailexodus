import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildPlaybook,
  buildRouteReference,
  dryRunMigration,
  getProviderInfo,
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
  const subscriberReference = playbook.routeReference.objectReferences.find(
    (item) => item.group === "subscribers",
  );
  const automationReference = playbook.routeReference.blocked.find((item) => item.group === "automations");

  assert.equal(playbook.summary.includes("7 object types"), true);
  assert.equal(groups.includes("automations"), false);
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
  const sequenzy = getProviderInfo("sequenzy");

  for (const provider of providerCoverage) {
    if (provider.slug === "other") continue;
    const destinationGroups = provider.destinationGroups ?? provider.supportedGroups;
    const reference = buildRouteReference(sequenzy, provider);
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
