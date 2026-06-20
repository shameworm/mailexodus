export const schemaVersion = "0.1.0";

export type MigrationManifest = {
  schemaVersion: string;
  from: string;
  to: string;
  generatedAt: string;
  objects: {
    profiles: unknown[];
    segments: unknown[];
    templates: unknown[];
    flows: unknown[];
  };
  report: {
    moved: string[];
    partial: string[];
    skipped: string[];
    manualReview: string[];
  };
};

export const portableSchema = {
  version: schemaVersion,
  objects: {
    profile: ["email", "phone", "consent", "customFields", "tags", "timestamps"],
    segment: ["name", "rules", "sourceExpression", "destinationExpression"],
    template: ["name", "subject", "preheader", "html", "text", "assets"],
    flow: ["name", "trigger", "steps", "status", "notes"],
  },
  flowSteps: ["wait", "send", "split", "tag", "webhook", "exit"],
} as const;

export function createEmptyManifest({ from, to }: { from: string; to: string }): MigrationManifest {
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
