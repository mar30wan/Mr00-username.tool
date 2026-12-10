import { z } from "zod";
import { USERNAME_TYPES } from "@mr00-username/shared";

const discordWebhookSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);

      return (
        url.protocol === "https:" &&
        (
          url.hostname === "discord.com" ||
          url.hostname === "discordapp.com"
        ) &&
        url.pathname.startsWith("/api/webhooks/")
      );
    } catch {
      return false;
    }
  }, "A valid Discord webhook URL is required.");

export const startSessionSchema = z.object({
  enabledTypes: z
    .array(z.enum(USERNAME_TYPES))
    .min(1)
    .max(USERNAME_TYPES.length)
    .default([...USERNAME_TYPES])
    .refine(
      (types) => new Set(types).size === types.length,
      "Username types must be unique."
    ),

  randomMixed: z.literal(true).default(true),

  continuous: z.literal(true).default(true),

  webhookEnabled: z.boolean().default(false),

  webhookUrl: discordWebhookSchema.optional()
}).strict().superRefine((data, context) => {
  if (data.webhookEnabled && !data.webhookUrl) {
    context.addIssue({
      code: "custom",
      path: ["webhookUrl"],
      message: "Webhook URL is required when notifications are enabled."
    });
  }

  if (!data.webhookEnabled && data.webhookUrl) {
    context.addIssue({
      code: "custom",
      path: ["webhookUrl"],
      message: "Disable webhook notifications before omitting the URL."
    });
  }
});

export type StartSessionInput = z.infer<
  typeof startSessionSchema
>;
