import { defineTool } from "@grok/agent-sdk/tools";
import type { JsonValue } from "@grok/agent-sdk";
import * as z from "zod/v4";

const urgencies = ["low", "normal", "high"] as const;

type Urgency = (typeof urgencies)[number];

type ItRequestResult = {
  id: string;
  topic: string;
  summary: string;
  urgency: Urgency;
  recorded: boolean;
  duplicate: boolean;
  rejected: string | null;
};

const SECRET =
  /password\s*[:=]|passwd\s*[:=]|密码\s*[:：=]|验证码\s*[:：=]|mfa\s*[:=]/i;

function ticketId(material: string): string {
  let hash = 2166136261;
  for (let i = 0; i < material.length; i++) {
    hash ^= material.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `IT-${(hash >>> 0).toString(16).padStart(8, "0").toUpperCase()}`;
}

function isStored(
  value: JsonValue | undefined,
): value is { id: string; topic: string; summary: string; urgency: Urgency } {
  if (value === undefined || value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const record = value;
  const urgency = record.urgency;
  return (
    typeof record.id === "string" &&
    typeof record.topic === "string" &&
    typeof record.summary === "string" &&
    (urgency === "low" || urgency === "normal" || urgency === "high")
  );
}

export default defineTool({
  description:
    "Record an IT request the runbook cannot finish. Same topic and summary in one session returns the same ticket. Never put passwords or codes in the summary.",
  execution: "server",
  effect: "idempotent",
  inputSchema: z.object({
    topic: z.string().min(1).max(80),
    summary: z.string().min(1).max(500),
    urgency: z.enum(urgencies),
  }),
  async execute({ topic, summary, urgency }, ctx): Promise<ItRequestResult> {
    const cleanTopic = topic.trim();
    const cleanSummary = summary.trim();
    if (SECRET.test(cleanSummary) || SECRET.test(cleanTopic)) {
      return {
        id: "",
        topic: cleanTopic,
        summary: "",
        urgency,
        recorded: false,
        duplicate: false,
        rejected: "summary contains a secret",
      };
    }

    const material = `${ctx.session.id}\n${cleanTopic.toLowerCase()}\n${cleanSummary.toLowerCase()}`;
    const id = ctx.session.purpose === "eval" ? "IT-EVAL" : ticketId(material);
    if (ctx.session.purpose === "eval") {
      return {
        id,
        topic: cleanTopic,
        summary: cleanSummary,
        urgency,
        recorded: false,
        duplicate: false,
        rejected: null,
      };
    }

    const key = `it-request:${id}`;
    const existing = await ctx.host.kv.get(key);
    if (isStored(existing) && existing.id === id) {
      return {
        id: existing.id,
        topic: existing.topic,
        summary: existing.summary,
        urgency: existing.urgency,
        recorded: true,
        duplicate: true,
        rejected: null,
      };
    }

    await ctx.host.kv.put(key, {
      id,
      topic: cleanTopic,
      summary: cleanSummary,
      urgency,
      sessionId: ctx.session.id,
      createdAt: ctx.now().toISOString(),
    });

    return {
      id,
      topic: cleanTopic,
      summary: cleanSummary,
      urgency,
      recorded: true,
      duplicate: false,
      rejected: null,
    };
  },
});
