export const schemaVersion = "0.1.0";

export const portableSchema = {
  version: schemaVersion,
  objects: {
    profile: ["email", "phone", "consent", "customFields", "tags", "timestamps"],
    segment: ["name", "rules", "sourceExpression", "destinationExpression"],
    template: ["name", "subject", "preheader", "html", "text", "assets"],
    flow: ["name", "trigger", "steps", "status", "notes"],
  },
  flowSteps: ["wait", "send", "split", "tag", "webhook", "exit"],
};

export function createEmptyManifest({ from, to }) {
  return {
    schemaVersion,
    from,
    to,
    generatedAt: new Date().toISOString(),
    objects: {
      profiles: [],
      segments: [],
      templates: [],
      flows: [],
    },
    report: {
      moved: [],
      partial: [],
      skipped: [],
      manualReview: [],
    },
  };
}
