type PromptPlatform = {
  slug: string;
  name: string;
};

export const MAILEXODUS_SKILL_BRIEF = `# mailexodus skill

mailexodus is a migration guide for agents, not an automatic migrator. It tells the agent what to read, how to map it into the portable schema, what the destination can import, and what must stay manual.

Workflow:
1. Resolve the source and destination platform slugs.
2. Get the migration playbook for the exact route.
3. Check both sides of coverage: source export support and destination import/write support.
4. Produce a dry-run report before any write.
5. Treat sender reputation, historical analytics, in-flight automations, A/B test history, and provider-only assets as manual review.
6. Confirm with the user before destination writes. Migrate drafts/disabled first, then verify counts.`;

export function buildAgentPrompt(from: PromptPlatform, to: PromptPlatform) {
  return `${MAILEXODUS_SKILL_BRIEF}

# Prompt

Use the mailexodus skill to plan a migration from ${from.name} (${from.slug}) to ${to.name} (${to.slug}).

First report:
- what ${from.name} can export through its API
- what ${to.name} can import or write through its API
- which object types move cleanly, need review, or cannot move because either side does not expose them

Then build the agent playbook:
- authenticate source and destination
- read each supported source object type
- map it into the mailexodus portable schema
- write or stage each destination object type only where ${to.name} exposes a safe import/write surface
- leave campaigns, templates, segments, and automations as drafts or disabled until reviewed

Do not perform destination writes until I approve the dry-run report. Call out Mailchimp-style destination gaps plainly instead of promising a full migration when the destination API does not expose the object.`;
}

export function buildGenericAgentPrompt(to?: PromptPlatform) {
  const destination = to ? `${to.name} (${to.slug})` : "the destination platform";
  return `${MAILEXODUS_SKILL_BRIEF}

# Prompt

Use the mailexodus skill to plan my email platform migration into ${destination}.

Ask me for the source platform if it is missing. Before proposing writes, compare what the source can export with what ${to?.name ?? "the destination"} can import or write. Return a dry-run playbook with clean moves, review items, destination import gaps, and manual tasks. Do not write to the destination until I approve.`;
}
