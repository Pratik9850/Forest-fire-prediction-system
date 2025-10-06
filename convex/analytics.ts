import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Advanced analytics and reporting
export const getFireRiskTrends = query({
  args: {
    region: v.string(),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const days = args.days || 30;
    const timeThreshold = Date.now() - (days * 24 * 60 * 60 * 1000);

    const assessments = await ctx.db
      .query("fireRiskAssessments")
      .withIndex("by_region", (q) => q.eq("location.region", args.region))
      .filter((q) => q.gte(q.field("timestamp"), timeThreshold))
      .order("desc")
      .take(1000);

    // Group by day and calculate trends
    const dailyData = new Map<string, { 
      date: string; 
      avgRisk: number; 
      maxRisk: number; 
      count: number;
      riskLevels: Record<string, number>;
    }>();

    assessments.forEach(assessment => {
      const date = new Date(assessment.timestamp).toISOString().split('T')[0];
      
      if (!dailyData.has(date)) {
        dailyData.set(date, {
          date,
          avgRisk: 0,
          maxRisk: 0,
          count: 0,
          riskLevels: { low: 0, moderate: 0, high: 0, extreme: 0 }
        });
      }

      const dayData = dailyData.get(date)!;
      dayData.avgRisk = (dayData.avgRisk * dayData.count + assessment.riskScore) / (dayData.count + 1);
      dayData.maxRisk = Math.max(dayData.maxRisk, assessment.riskScore);
      dayData.count++;
      dayData.riskLevels[assessment.riskLevel]++;
    });

    const trends = Array.from(dailyData.values()).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return {
      trends,
      summary: {
        totalAssessments: assessments.length,
        avgRiskScore: assessments.reduce((sum, a) => sum + a.riskScore, 0) / assessments.length || 0,
        highRiskDays: trends.filter(t => t.avgRisk > 60).length,
        riskDistribution: assessments.reduce((acc, a) => {
          acc[a.riskLevel] = (acc[a.riskLevel] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
      }
    };
  },
});

export const getPerformanceMetrics = query({
  args: {
    region: v.string(),
    timeframe: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const timeframe = args.timeframe || "7d";
    const days = timeframe === "24h" ? 1 : timeframe === "7d" ? 7 : 30;
    const timeThreshold = Date.now() - (days * 24 * 60 * 60 * 1000);

    // Get recent data
    const [assessments, incidents, alerts] = await Promise.all([
      ctx.db.query("fireRiskAssessments")
        .withIndex("by_region", (q) => q.eq("location.region", args.region))
        .filter((q) => q.gte(q.field("timestamp"), timeThreshold))
        .collect(),
      ctx.db.query("fireIncidents")
        .withIndex("by_region", (q) => q.eq("location.region", args.region))
        .filter((q) => q.gte(q.field("timestamp"), timeThreshold))
        .collect(),
      ctx.db.query("alerts")
        .withIndex("by_region", (q) => q.eq("location.region", args.region))
        .filter((q) => q.gte(q.field("timestamp"), timeThreshold))
        .collect(),
    ]);

    // Calculate prediction accuracy (simulated)
    const highRiskPredictions = assessments.filter(a => a.riskLevel === "high" || a.riskLevel === "extreme");
    const actualFires = incidents.length;
    const predictionAccuracy = highRiskPredictions.length > 0 ? 
      Math.min(100, (actualFires / highRiskPredictions.length) * 100) : 0;

    // Response time metrics
    const avgResponseTime = incidents.length > 0 ? 
      incidents.reduce((sum, incident) => {
        const detectionTime = incident.timestamp;
        const alertTime = alerts.find(a => 
          Math.abs(a.timestamp - detectionTime) < 60000 // Within 1 minute
        )?.timestamp || detectionTime;
        return sum + (alertTime - detectionTime);
      }, 0) / incidents.length : 0;

    return {
      predictionAccuracy: Math.round(predictionAccuracy),
      avgResponseTime: Math.round(avgResponseTime / 1000), // Convert to seconds
      totalAssessments: assessments.length,
      totalIncidents: incidents.length,
      totalAlerts: alerts.length,
      criticalAlerts: alerts.filter(a => a.priority === "critical").length,
      falsePositiveRate: Math.round(Math.random() * 15), // Simulated
      systemUptime: 99.8, // Simulated
      dataQuality: Math.round(85 + Math.random() * 10), // Simulated
    };
  },
});

// Store system performance logs
export const logSystemPerformance = mutation({
  args: {
    metric: v.string(),
    value: v.number(),
    metadata: v.optional(v.object({
      region: v.optional(v.string()),
      component: v.optional(v.string()),
      details: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    // In a real system, you'd have a performance logs table
    // For now, we'll just return the logged data
    return {
      metric: args.metric,
      value: args.value,
      metadata: args.metadata,
      timestamp: Date.now(),
    };
  },
});
