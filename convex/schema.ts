import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // Environmental sensor data
  environmentalData: defineTable({
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    temperature: v.number(), // Celsius
    humidity: v.number(), // Percentage
    windSpeed: v.number(), // km/h
    windDirection: v.number(), // Degrees
    soilMoisture: v.number(), // Percentage
    vegetationDryness: v.number(), // Index 0-100
    timestamp: v.number(),
    source: v.optional(v.string()), // "sensor", "api", "satellite", "manual"
    quality: v.optional(v.number()), // Data quality score 0-100
  }).index("by_location", ["location.latitude", "location.longitude"])
    .index("by_timestamp", ["timestamp"])
    .index("by_region", ["location.region"])
    .index("by_source", ["source"]),

  // Fire risk assessments
  fireRiskAssessments: defineTable({
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    riskLevel: v.union(
      v.literal("low"),
      v.literal("moderate"),
      v.literal("high"),
      v.literal("extreme")
    ),
    riskScore: v.number(), // 0-100
    factors: v.object({
      temperature: v.number(),
      humidity: v.number(),
      windSpeed: v.number(),
      soilMoisture: v.number(),
      vegetationDryness: v.number(),
    }),
    prediction: v.object({
      probability: v.number(), // 0-1
      confidence: v.number(), // 0-1
      timeframe: v.string(), // "24h", "48h", "72h"
      model: v.optional(v.string()), // ML model used
    }),
    timestamp: v.number(),
    validUntil: v.optional(v.number()),
  }).index("by_location", ["location.latitude", "location.longitude"])
    .index("by_risk_level", ["riskLevel"])
    .index("by_timestamp", ["timestamp"])
    .index("by_region", ["location.region"])
    .index("by_valid_until", ["validUntil"]),

  // Fire incidents (detected or reported)
  fireIncidents: defineTable({
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    status: v.union(
      v.literal("detected"),
      v.literal("confirmed"),
      v.literal("contained"),
      v.literal("extinguished")
    ),
    severity: v.union(
      v.literal("minor"),
      v.literal("moderate"),
      v.literal("major"),
      v.literal("extreme")
    ),
    size: v.number(), // Hectares
    detectionMethod: v.union(
      v.literal("satellite"),
      v.literal("sensor"),
      v.literal("manual"),
      v.literal("ai_prediction"),
      v.literal("drone"),
      v.literal("aircraft")
    ),
    description: v.optional(v.string()),
    timestamp: v.number(),
    updatedAt: v.optional(v.number()),
    estimatedContainment: v.optional(v.number()),
    resourcesDeployed: v.optional(v.array(v.string())),
    evacuationRadius: v.optional(v.number()),
  }).index("by_status", ["status"])
    .index("by_severity", ["severity"])
    .index("by_timestamp", ["timestamp"])
    .index("by_region", ["location.region"])
    .index("by_detection_method", ["detectionMethod"]),

  // Enhanced alert notifications
  alerts: defineTable({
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
    isRead: v.boolean(),
    timestamp: v.number(),
    expiresAt: v.optional(v.number()),
    acknowledgedBy: v.optional(v.array(v.string())),
    escalationLevel: v.optional(v.number()),
  }).index("by_priority", ["priority"])
    .index("by_type", ["type"])
    .index("by_timestamp", ["timestamp"])
    .index("by_region", ["location.region"])
    .index("by_expires_at", ["expiresAt"]),

  // Alert metadata for enhanced notifications
  alertMetadata: defineTable({
    alertId: v.id("alerts"),
    affectedRadius: v.number(), // km
    estimatedImpact: v.string(),
    recommendedActions: v.array(v.string()),
    expiresAt: v.number(),
    timestamp: v.number(),
    notificationsSent: v.optional(v.number()),
    responseTime: v.optional(v.number()),
  }).index("by_alert_id", ["alertId"])
    .index("by_expires_at", ["expiresAt"]),

  // Monitoring stations/sensors
  monitoringStations: defineTable({
    name: v.string(),
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    type: v.union(
      v.literal("weather_station"),
      v.literal("iot_sensor"),
      v.literal("satellite"),
      v.literal("drone"),
      v.literal("camera"),
      v.literal("smoke_detector")
    ),
    status: v.union(
      v.literal("active"),
      v.literal("inactive"),
      v.literal("maintenance"),
      v.literal("error")
    ),
    lastUpdate: v.number(),
    capabilities: v.array(v.string()),
    batteryLevel: v.optional(v.number()),
    signalStrength: v.optional(v.number()),
    maintenanceSchedule: v.optional(v.number()),
    installationDate: v.optional(v.number()),
  }).index("by_type", ["type"])
    .index("by_status", ["status"])
    .index("by_region", ["location.region"])
    .index("by_last_update", ["lastUpdate"]),

  // Weather forecast data
  weatherForecasts: defineTable({
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    forecastTime: v.number(), // When the forecast is for
    temperature: v.number(),
    humidity: v.number(),
    windSpeed: v.number(),
    windDirection: v.number(),
    precipitation: v.number(),
    description: v.string(),
    source: v.string(),
    confidence: v.number(),
    timestamp: v.number(), // When forecast was made
  }).index("by_location", ["location.latitude", "location.longitude"])
    .index("by_forecast_time", ["forecastTime"])
    .index("by_region", ["location.region"]),

  // System performance logs
  performanceLogs: defineTable({
    metric: v.string(),
    value: v.number(),
    component: v.string(),
    region: v.optional(v.string()),
    details: v.optional(v.string()),
    timestamp: v.number(),
  }).index("by_metric", ["metric"])
    .index("by_component", ["component"])
    .index("by_timestamp", ["timestamp"]),

  // User preferences and settings
  userPreferences: defineTable({
    userId: v.id("users"),
    notificationChannels: v.array(v.string()),
    alertThresholds: v.object({
      riskLevel: v.string(),
      radius: v.number(),
    }),
    preferredRegions: v.array(v.string()),
    dashboardLayout: v.optional(v.string()),
    timezone: v.optional(v.string()),
    language: v.optional(v.string()),
  }).index("by_user_id", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
