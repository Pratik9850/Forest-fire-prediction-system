"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Advanced ML-powered fire risk prediction
export const advancedFireRiskPrediction: any = action({
  args: {
    location: v.object({
      latitude: v.number(),
      longitude: v.number(),
      region: v.string(),
    }),
    timeframe: v.optional(v.string()),
    includeWeatherForecast: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    try {
      // Get historical environmental data
      const historicalData: any[] = await ctx.runQuery(api.fireRisk.getEnvironmentalData, {
        latitude: args.location.latitude,
        longitude: args.location.longitude,
        hours: 168, // 7 days
      });

      if (historicalData.length === 0) {
        throw new Error("Insufficient historical data for ML prediction");
      }

      // Get weather forecast if requested
      let forecastData = null;
      if (args.includeWeatherForecast) {
        forecastData = await ctx.runAction(api.weatherAPI.fetchWeatherForecast, {
          latitude: args.location.latitude,
          longitude: args.location.longitude,
          region: args.location.region,
        });
      }

      // Use OpenAI for advanced analysis
      const openai = new (await import("openai")).default({
        baseURL: process.env.CONVEX_OPENAI_BASE_URL,
        apiKey: process.env.CONVEX_OPENAI_API_KEY,
      });

      const prompt = `
      You are an advanced wildfire prediction AI system. Analyze the following data and provide a comprehensive fire risk assessment:

      LOCATION: ${args.location.region} (${args.location.latitude}, ${args.location.longitude})
      
      HISTORICAL DATA (${historicalData.length} data points over 7 days):
      ${historicalData.slice(0, 10).map((d: any) => 
        `- ${new Date(d.timestamp).toISOString()}: Temp ${d.temperature}°C, Humidity ${d.humidity}%, Wind ${d.windSpeed}km/h, Soil ${d.soilMoisture}%, Vegetation ${d.vegetationDryness}/100`
      ).join('\n')}

      ${forecastData?.success ? `
      WEATHER FORECAST:
      ${forecastData.forecasts.slice(0, 5).map((f: any) => 
        `- ${new Date(f.timestamp).toISOString()}: ${f.description}, Temp ${f.temperature}°C, Humidity ${f.humidity}%, Wind ${f.windSpeed}km/h`
      ).join('\n')}
      ` : ''}

      ANALYSIS REQUIREMENTS:
      1. Calculate fire risk probability (0-1) for next ${args.timeframe || '24h'}
      2. Identify key risk factors and their weights
      3. Provide confidence level (0-1)
      4. Suggest specific mitigation strategies
      5. Estimate potential fire spread rate and direction
      6. Recommend monitoring frequency
      7. Assess evacuation risk level

      Return JSON with: {
        "riskProbability": number,
        "confidence": number,
        "riskLevel": "low|moderate|high|extreme",
        "keyFactors": [{"factor": string, "weight": number, "value": number}],
        "mitigationStrategies": [string],
        "spreadPrediction": {"rate": number, "direction": number, "maxRadius": number},
        "monitoringRecommendation": {"frequency": string, "priority": string},
        "evacuationRisk": "none|low|moderate|high|immediate",
        "reasoning": string
      }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
      });

      const analysis = JSON.parse(response.choices[0].message.content || "{}");

      // Store the advanced prediction
      await ctx.runMutation(api.fireRisk.addEnvironmentalData, {
        location: args.location,
        temperature: historicalData[0].temperature,
        humidity: historicalData[0].humidity,
        windSpeed: historicalData[0].windSpeed,
        windDirection: historicalData[0].windDirection,
        soilMoisture: historicalData[0].soilMoisture,
        vegetationDryness: historicalData[0].vegetationDryness,
      });

      // Create alert if high risk
      if (analysis.riskLevel === "high" || analysis.riskLevel === "extreme") {
        await ctx.runMutation(api.notifications.createAdvancedAlert, {
          type: "high_risk",
          priority: analysis.riskLevel === "extreme" ? "emergency" : "critical",
          title: `${analysis.riskLevel.toUpperCase()} Fire Risk - ML Prediction`,
          message: `Advanced ML model predicts ${analysis.riskLevel} fire risk (${Math.round(analysis.riskProbability * 100)}% probability) in ${args.location.region}. ${analysis.reasoning}`,
          location: args.location,
          affectedRadius: analysis.spreadPrediction?.maxRadius || 10,
          estimatedImpact: `Potential spread: ${analysis.spreadPrediction?.rate || 0} km/h`,
          recommendedActions: analysis.mitigationStrategies || [],
        });
      }

      return {
        success: true,
        prediction: analysis,
        dataPoints: historicalData.length,
        forecastIncluded: !!forecastData?.success,
        timestamp: Date.now(),
        model: "GPT-4o-mini Enhanced",
      };

    } catch (error) {
      console.error("Advanced ML prediction failed:", error);
      
      // Fallback to basic prediction
      const basicPrediction: any = await ctx.runAction(api.fireRisk.predictFireRisk, {
        location: args.location,
        timeframe: args.timeframe,
      });

      return {
        success: false,
        fallback: basicPrediction,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: Date.now(),
      };
    }
  },
});

// Pattern recognition for fire behavior
export const analyzeFirePatterns: any = action({
  args: {
    region: v.string(),
    analysisType: v.union(
      v.literal("seasonal"),
      v.literal("weather_correlation"),
      v.literal("spread_patterns"),
      v.literal("risk_hotspots")
    ),
  },
  handler: async (ctx, args) => {
    try {
      // Get comprehensive historical data
      const [riskAssessments, incidents, environmentalData]: [any[], any[], any] = await Promise.all([
        ctx.runQuery(api.fireRisk.getCurrentRiskAssessments, { region: args.region, limit: 500 }),
        ctx.runQuery(api.fireRisk.getFireIncidents, { region: args.region, limit: 200 }),
        ctx.runQuery(api.analytics.getFireRiskTrends, { region: args.region, days: 90 }),
      ]);

      const openai = new (await import("openai")).default({
        baseURL: process.env.CONVEX_OPENAI_BASE_URL,
        apiKey: process.env.CONVEX_OPENAI_API_KEY,
      });

      let analysisPrompt = "";
      
      switch (args.analysisType) {
        case "seasonal":
          analysisPrompt = `Analyze seasonal fire patterns in ${args.region} based on ${riskAssessments?.length || 0} risk assessments and ${incidents?.length || 0} incidents. Identify peak risk seasons, monthly trends, and seasonal factors.`;
          break;
        case "weather_correlation":
          analysisPrompt = `Analyze weather-fire correlations in ${args.region}. Identify which weather conditions most strongly predict fire risk and incidents.`;
          break;
        case "spread_patterns":
          analysisPrompt = `Analyze fire spread patterns in ${args.region}. Identify common spread directions, rates, and geographical factors affecting fire behavior.`;
          break;
        case "risk_hotspots":
          analysisPrompt = `Identify fire risk hotspots in ${args.region}. Analyze geographical areas with highest risk concentrations and recurring fire activity.`;
          break;
      }

      const prompt = `
      ${analysisPrompt}

      DATA SUMMARY:
      - Risk Assessments: ${riskAssessments?.length || 0}
      - Fire Incidents: ${incidents?.length || 0}
      - Trend Data: ${environmentalData?.trends?.length || 0} days

      Recent Risk Distribution: ${JSON.stringify(environmentalData?.summary?.riskDistribution || {})}

      Provide insights in JSON format with:
      {
        "patterns": [{"pattern": string, "confidence": number, "evidence": string}],
        "insights": [string],
        "recommendations": [string],
        "riskFactors": [{"factor": string, "impact": number}],
        "predictions": [{"timeframe": string, "prediction": string, "confidence": number}]
      }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      });

      const analysis = JSON.parse(response.choices[0].message.content || "{}");

      return {
        success: true,
        analysisType: args.analysisType,
        region: args.region,
        analysis,
        dataPoints: {
          riskAssessments: riskAssessments?.length || 0,
          incidents: incidents?.length || 0,
          trendDays: environmentalData?.trends?.length || 0,
        },
        timestamp: Date.now(),
      };

    } catch (error) {
      console.error("Pattern analysis failed:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: Date.now(),
      };
    }
  },
});
