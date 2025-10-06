import { mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Enhanced notification system
export const createAdvancedAlert = mutation({
  args: {
    type: v.union(
      v.literal("high_risk"),
      v.literal("fire_detected"),
      v.literal("weather_warning"),
      v.literal("system_alert"),
      v.literal("evacuation_notice"),
      v.literal("resource_deployment")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical"),
      v.literal("emergency")
    ),
    title: v.string(),
    message: v.string(),
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    affectedRadius: v.optional(v.number()), // km
    estimatedImpact: v.optional(v.string()),
    recommendedActions: v.optional(v.array(v.string())),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const alertId = await ctx.db.insert("alerts", {
      type: args.type,
      priority: args.priority,
      title: args.title,
      message: args.message,
      location: args.location,
      isRead: false,
      timestamp: Date.now(),
    });

    // Store additional alert metadata
    await ctx.db.insert("alertMetadata", {
      alertId,
      affectedRadius: args.affectedRadius || 10,
      estimatedImpact: args.estimatedImpact || "Unknown",
      recommendedActions: args.recommendedActions || [],
      expiresAt: args.expiresAt || (Date.now() + 24 * 60 * 60 * 1000), // 24 hours default
      timestamp: Date.now(),
    });

    return alertId;
  },
});

// Send emergency notifications
export const sendEmergencyNotification = action({
  args: {
    alertId: v.id("alerts"),
    channels: v.array(v.union(
      v.literal("email"),
      v.literal("sms"),
      v.literal("push"),
      v.literal("webhook")
    )),
    recipients: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const alert = await ctx.runQuery(api.fireRisk.getAlerts, { limit: 1 });
    
    if (!alert || alert.length === 0) {
      throw new Error("Alert not found");
    }

    const alertData = alert[0];
    const notifications = [];

    for (const channel of args.channels) {
      for (const recipient of args.recipients) {
        try {
          let result;
          
          switch (channel) {
            case "email":
              result = await sendEmailNotification(alertData, recipient);
              break;
            case "sms":
              result = await sendSMSNotification(alertData, recipient);
              break;
            case "push":
              result = await sendPushNotification(alertData, recipient);
              break;
            case "webhook":
              result = await sendWebhookNotification(alertData, recipient);
              break;
          }

          notifications.push({
            channel,
            recipient,
            status: "sent",
            result,
            timestamp: Date.now(),
          });
        } catch (error) {
          notifications.push({
            channel,
            recipient,
            status: "failed",
            error: error instanceof Error ? error.message : "Unknown error",
            timestamp: Date.now(),
          });
        }
      }
    }

    return {
      alertId: args.alertId,
      notifications,
      summary: {
        total: notifications.length,
        sent: notifications.filter(n => n.status === "sent").length,
        failed: notifications.filter(n => n.status === "failed").length,
      },
    };
  },
});

async function sendEmailNotification(alert: any, recipient: string) {
  // Simulate email sending
  return {
    messageId: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    recipient,
    subject: `🚨 ${alert.title}`,
    status: "delivered",
  };
}

async function sendSMSNotification(alert: any, recipient: string) {
  // Simulate SMS sending
  return {
    messageId: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    recipient,
    message: `ALERT: ${alert.title} - ${alert.message}`,
    status: "delivered",
  };
}

async function sendPushNotification(alert: any, recipient: string) {
  // Simulate push notification
  return {
    messageId: `push_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    recipient,
    title: alert.title,
    body: alert.message,
    status: "delivered",
  };
}

async function sendWebhookNotification(alert: any, webhookUrl: string) {
  // Simulate webhook call
  return {
    messageId: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    url: webhookUrl,
    payload: alert,
    status: "delivered",
  };
}
