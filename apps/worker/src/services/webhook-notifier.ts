const DISCORD_WEBHOOK_HOSTS = new Set([
  "discord.com",
  "discordapp.com"
]);

const WEBHOOK_PATH_PATTERN =
  /^\/api\/webhooks\/\d+\/[\w.-]+\/?$/;

const REQUEST_TIMEOUT_MS = 10_000;

export interface AvailableWebhookNotification {
  username: string;
  checkedAt: string;
  sessionId: string;
}

function validateWebhookUrl(value: string): URL {
  const url = new URL(value);

  if (
    url.protocol !== "https:" ||
    !DISCORD_WEBHOOK_HOSTS.has(url.hostname) ||
    url.port !== "" ||
    url.username !== "" ||
    url.password !== "" ||
    !WEBHOOK_PATH_PATTERN.test(url.pathname)
  ) {
    throw new Error("INVALID_DISCORD_WEBHOOK_URL");
  }

  return url;
}

export async function notifyAvailableUsername(
  webhookUrl: string,
  notification: AvailableWebhookNotification
): Promise<void> {
  const url = validateWebhookUrl(webhookUrl);

  const response = await fetch(url, {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      allowed_mentions: {
        parse: []
      },
      embeds: [
        {
          title: "Available Discord Username",
          color: 0x22c55e,
          fields: [
            {
              name: "Username",
              value: `\`${notification.username}\``,
              inline: true
            },
            {
              name: "Status",
              value: "AVAILABLE",
              inline: true
            },
            {
              name: "Session",
              value: `\`${notification.sessionId}\``,
              inline: false
            }
          ],
          footer: {
            text: "Mr00 Username Checker"
          },
          timestamp: notification.checkedAt
        }
      ]
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });

  if (!response.ok) {
    throw new Error(
      `DISCORD_WEBHOOK_REQUEST_FAILED_${response.status}`
    );
  }
}
