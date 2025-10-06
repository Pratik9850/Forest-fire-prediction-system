import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";

// Calculate fire risk score based on environmental factors
function calculateFireRiskScore(factors: {
  temperature: number;
  humidity: number;
  windSpeed: number;
  soilMoisture: number;
  vegetationDryness: number;
}): { score: number; level: "low" | "moderate" | "high" | "extreme" } {
  let score = 0;

  // Temperature factor (0-30 points)
  if (factors.temperature > 35) score += 30;
  else if (factors.temperature > 30) score += 25;
  else if (factors.temperature > 25) score += 15;
  else if (factors.temperature > 20) score += 10;
  else score += 5;

  // Humidity factor (0-25 points, inverse relationship)
  if (factors.humidity < 20) score += 25;
  else if (factors.humidity < 30) score += 20;
  else if (factors.humidity < 40) score += 15;
  else if (factors.humidity < 50) score += 10;
  else score += 5;

  // Wind speed factor (0-20 points)
  if (factors.windSpeed > 50) score += 20;
  else if (factors.windSpeed > 30) score += 15;
  else if (factors.windSpeed > 20) score += 10;
  else if (factors.windSpeed > 10) score += 5;

  // Soil moisture factor (0-15 points, inverse relationship)
  if (factors.soilMoisture < 20) score += 15;
  else if (factors.soilMoisture < 30) score += 12;
  else if (factors.soilMoisture < 40) score += 8;
  else if (factors.soilMoisture < 50) score += 5;

  // Vegetation dryness factor (0-10 points)
  score += Math.floor(factors.vegetationDryness / 10);

  // Determine risk level
  let level: "low" | "moderate" | "high" | "extreme";
  if (score >= 80) level = "extreme";
  else if (score >= 60) level = "high";
  else if (score >= 40) level = "moderate";
  else level = "low";

  return { score: Math.min(score, 100), level };
}

// Get current fire risk assessments
export const getCurrentRiskAssessments = query({
  args: {
    region: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.region) {
      const assessments = await ctx.db
        .query("fireRiskAssessments")
        .withIndex("by_region", (q) => q.eq("location.region", args.region!))
        .order("desc")
        .take(args.limit || 50);
      return assessments;
    }
    
    const assessments = await ctx.db
      .query("fireRiskAssessments")
      .order("desc")
      .take(args.limit || 50);

    return assessments;
  },
});

// Get environmental data for a specific location
export const getEnvironmentalData = query({
  args: {
    latitude: v.number(),
    longitude: v.number(),
    hours: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const hoursBack = args.hours || 24;
    const timeThreshold = Date.now() - (hoursBack * 60 * 60 * 1000);

    const data = await ctx.db
      .query("environmentalData")
      .withIndex("by_timestamp", (q) => q.gte("timestamp", timeThreshold))
      .filter((q) => 
        q.and(
          q.gte(q.field("location.latitude"), args.latitude - 0.1),
          q.lte(q.field("location.latitude"), args.latitude + 0.1),
          q.gte(q.field("location.longitude"), args.longitude - 0.1),
          q.lte(q.field("location.longitude"), args.longitude + 0.1)
        )
      )
      .order("desc")
      .take(100);

    return data;
  },
});

// Add environmental data
export const addEnvironmentalData = mutation({
  args: {
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    temperature: v.number(),
    humidity: v.number(),
    windSpeed: v.number(),
    windDirection: v.number(),
    soilMoisture: v.number(),
    vegetationDryness: v.number(),
  },
  handler: async (ctx, args) => {
    const timestamp = Date.now();
    
    // Add environmental data
    const dataId = await ctx.db.insert("environmentalData", {
      ...args,
      timestamp,
    });

    // Calculate and store fire risk assessment
    const riskCalculation = calculateFireRiskScore({
      temperature: args.temperature,
      humidity: args.humidity,
      windSpeed: args.windSpeed,
      soilMoisture: args.soilMoisture,
      vegetationDryness: args.vegetationDryness,
    });

    const assessmentId = await ctx.db.insert("fireRiskAssessments", {
      location: args.location,
      riskLevel: riskCalculation.level,
      riskScore: riskCalculation.score,
      factors: {
        temperature: args.temperature,
        humidity: args.humidity,
        windSpeed: args.windSpeed,
        soilMoisture: args.soilMoisture,
        vegetationDryness: args.vegetationDryness,
      },
      prediction: {
        probability: riskCalculation.score / 100,
        confidence: 0.85, // Simulated confidence
        timeframe: "24h",
      },
      timestamp,
    });

    // Create alert if risk is high or extreme
    if (riskCalculation.level === "high" || riskCalculation.level === "extreme") {
      await ctx.db.insert("alerts", {
        type: "high_risk",
        priority: riskCalculation.level === "extreme" ? "critical" : "high",
        title: `${riskCalculation.level.toUpperCase()} Fire Risk Detected`,
        message: `Fire risk level is ${riskCalculation.level} (${riskCalculation.score}/100) in ${args.location.region}`,
        location: args.location,
        isRead: false,
        timestamp,
      });
    }

    return { dataId, assessmentId, riskScore: riskCalculation.score, riskLevel: riskCalculation.level };
  },
});

// Get fire incidents
export const getFireIncidents = query({
  args: {
    region: v.optional(v.string()),
    status: v.optional(v.union(
      v.literal("detected"),
      v.literal("confirmed"),
      v.literal("contained"),
      v.literal("extinguished")
    )),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.region) {
      const incidents = await ctx.db
        .query("fireIncidents")
        .withIndex("by_region", (q) => q.eq("location.region", args.region!))
        .order("desc")
        .take(args.limit || 20);
      return incidents;
    } else if (args.status) {
      const incidents = await ctx.db
        .query("fireIncidents")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .take(args.limit || 20);
      return incidents;
    }
    
    const incidents = await ctx.db
      .query("fireIncidents")
      .order("desc")
      .take(args.limit || 20);

    return incidents;
  },
});

// Report fire incident
export const reportFireIncident = mutation({
  args: {
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    severity: v.union(
      v.literal("minor"),
      v.literal("moderate"),
      v.literal("major"),
      v.literal("extreme")
    ),
    size: v.number(),
    detectionMethod: v.union(
      v.literal("satellite"),
      v.literal("sensor"),
      v.literal("manual"),
      v.literal("ai_prediction")
    ),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const timestamp = Date.now();
    
    const incidentId = await ctx.db.insert("fireIncidents", {
      ...args,
      status: "detected",
      timestamp,
    });

    // Create critical alert for fire detection
    await ctx.db.insert("alerts", {
      type: "fire_detected",
      priority: "critical",
      title: "Fire Incident Detected",
      message: `${args.severity} fire detected in ${args.location.region}. Size: ${args.size} hectares.`,
      location: args.location,
      isRead: false,
      timestamp,
    });

    return incidentId;
  },
});

// Get alerts
export const getAlerts = query({
  args: {
    unreadOnly: v.optional(v.boolean()),
    priority: v.optional(v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical")
    )),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.priority) {
      let alerts = await ctx.db
        .query("alerts")
        .withIndex("by_priority", (q) => q.eq("priority", args.priority!))
        .order("desc")
        .take(args.limit || 50);

      if (args.unreadOnly) {
        alerts = alerts.filter(alert => !alert.isRead);
      }

      return alerts;
    }
    
    let alerts = await ctx.db
      .query("alerts")
      .order("desc")
      .take(args.limit || 50);

    if (args.unreadOnly) {
      alerts = alerts.filter(alert => !alert.isRead);
    }

    return alerts;
  },
});

// Mark alert as read
export const markAlertAsRead = mutation({
  args: { alertId: v.id("alerts") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.alertId, { isRead: true });
  },
});

// Get monitoring stations
export const getMonitoringStations = query({
  args: {
    region: v.optional(v.string()),
    type: v.optional(v.union(
      v.literal("weather_station"),
      v.literal("iot_sensor"),
      v.literal("satellite"),
      v.literal("drone")
    )),
  },
  handler: async (ctx, args) => {
    if (args.region) {
      return await ctx.db
        .query("monitoringStations")
        .withIndex("by_region", (q) => q.eq("location.region", args.region!))
        .collect();
    } else if (args.type) {
      return await ctx.db
        .query("monitoringStations")
        .withIndex("by_type", (q) => q.eq("type", args.type!))
        .collect();
    }
    
    return await ctx.db.query("monitoringStations").collect();
  },
});

// AI-powered fire risk prediction action
export const predictFireRisk = action({
  args: {
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    timeframe: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Get recent environmental data for the location
    const environmentalData = await ctx.runQuery(api.fireRisk.getEnvironmentalData, {
      latitude: args.location.latitude,
      longitude: args.location.longitude,
      hours: 72,
    });

    if (environmentalData.length === 0) {
      throw new Error("No environmental data available for this location");
    }

    // Use the bundled OpenAI API for AI prediction
    const openai = new (await import("openai")).default({
      baseURL: process.env.CONVEX_OPENAI_BASE_URL,
      apiKey: process.env.CONVEX_OPENAI_API_KEY,
    });

    const latestData = environmentalData[0];
    const prompt = `
    Analyze the following environmental data for fire risk prediction:
    
    Location: ${args.location.region} (${args.location.latitude}, ${args.location.longitude})
    Temperature: ${latestData.temperature}°C
    Humidity: ${latestData.humidity}%
    Wind Speed: ${latestData.windSpeed} km/h
    Soil Moisture: ${latestData.soilMoisture}%
    Vegetation Dryness: ${latestData.vegetationDryness}/100
    
    Historical data points: ${environmentalData.length}
    
    Provide a fire risk assessment with:
    1. Risk probability (0-1)
    2. Confidence level (0-1)
    3. Key risk factors
    4. Recommendations
    
    Format as JSON with fields: probability, confidence, keyFactors (array), recommendations (array)
    `;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4.1-nano",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      });

      const aiAnalysis = JSON.parse(response.choices[0].message.content || "{}");
      
      // Store the AI prediction
      const riskLevel = aiAnalysis.probability > 0.8 ? "extreme" : 
                       aiAnalysis.probability > 0.6 ? "high" :
                       aiAnalysis.probability > 0.4 ? "moderate" : "low";

      await ctx.runMutation(api.fireRisk.addEnvironmentalData, {
        location: args.location,
        temperature: latestData.temperature,
        humidity: latestData.humidity,
        windSpeed: latestData.windSpeed,
        windDirection: latestData.windDirection,
        soilMoisture: latestData.soilMoisture,
        vegetationDryness: latestData.vegetationDryness,
      });

      return {
        prediction: aiAnalysis,
        riskLevel,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("AI prediction failed:", error);
      // Fallback to rule-based calculation
      const riskCalculation = calculateFireRiskScore({
        temperature: latestData.temperature,
        humidity: latestData.humidity,
        windSpeed: latestData.windSpeed,
        soilMoisture: latestData.soilMoisture,
        vegetationDryness: latestData.vegetationDryness,
      });

      return {
        prediction: {
          probability: riskCalculation.score / 100,
          confidence: 0.75,
          keyFactors: ["temperature", "humidity", "wind"],
          recommendations: ["Monitor conditions closely", "Prepare fire suppression resources"],
        },
        riskLevel: riskCalculation.level,
        timestamp: Date.now(),
      };
    }
  },
});
