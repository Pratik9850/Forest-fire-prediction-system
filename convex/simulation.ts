import { mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Simulate environmental data for testing
export const simulateEnvironmentalData = action({
  args: {
    region: v.string(),
    count: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const count = args.count || 10;
    const regions = {
      "California": { lat: 36.7783, lng: -119.4179 },
      "Australia": { lat: -25.2744, lng: 133.7751 },
      "British Columbia": { lat: 53.7267, lng: -127.6476 },
      "Mediterranean": { lat: 41.9028, lng: 12.4964 },
      "Amazon": { lat: -3.4653, lng: -62.2159 },
    };

    const baseLocation = regions[args.region as keyof typeof regions] || regions["California"];
    
    for (let i = 0; i < count; i++) {
      // Generate random location within region
      const latitude = baseLocation.lat + (Math.random() - 0.5) * 2;
      const longitude = baseLocation.lng + (Math.random() - 0.5) * 2;
      
      // Generate realistic environmental data
      const temperature = 15 + Math.random() * 25; // 15-40°C
      const humidity = 20 + Math.random() * 60; // 20-80%
      const windSpeed = Math.random() * 40; // 0-40 km/h
      const windDirection = Math.random() * 360; // 0-360 degrees
      const soilMoisture = 10 + Math.random() * 70; // 10-80%
      const vegetationDryness = Math.random() * 100; // 0-100

      await ctx.runMutation(api.fireRisk.addEnvironmentalData, {
        location: {
          latitude,
          longitude,
          region: args.region,
        },
        temperature,
        humidity,
        windSpeed,
        windDirection,
        soilMoisture,
        vegetationDryness,
      });

      // Occasionally simulate fire incidents in high-risk areas
      if (temperature > 30 && humidity < 30 && windSpeed > 20 && Math.random() < 0.1) {
        await ctx.runMutation(api.fireRisk.reportFireIncident, {
          location: {
            latitude,
            longitude,
            region: args.region,
          },
          severity: Math.random() > 0.7 ? "major" : Math.random() > 0.4 ? "moderate" : "minor",
          size: Math.random() * 1000, // 0-1000 hectares
          detectionMethod: "ai_prediction",
          description: `Simulated fire incident based on high-risk conditions`,
        });
      }
    }

    return { message: `Generated ${count} environmental data points for ${args.region}` };
  },
});

// Initialize monitoring stations
export const initializeMonitoringStations = mutation({
  args: {},
  handler: async (ctx) => {
    const stations = [
      {
        name: "California Central Valley Station",
        location: { latitude: 36.7783, longitude: -119.4179, region: "California" },
        type: "weather_station" as const,
        status: "active" as const,
        capabilities: ["temperature", "humidity", "wind", "soil_moisture"],
      },
      {
        name: "Australian Outback Sensor Network",
        location: { latitude: -25.2744, longitude: 133.7751, region: "Australia" },
        type: "iot_sensor" as const,
        status: "active" as const,
        capabilities: ["temperature", "humidity", "vegetation_monitoring"],
      },
      {
        name: "BC Forest Satellite Monitor",
        location: { latitude: 53.7267, longitude: -127.6476, region: "British Columbia" },
        type: "satellite" as const,
        status: "active" as const,
        capabilities: ["thermal_imaging", "smoke_detection", "vegetation_analysis"],
      },
      {
        name: "Mediterranean Drone Patrol",
        location: { latitude: 41.9028, longitude: 12.4964, region: "Mediterranean" },
        type: "drone" as const,
        status: "active" as const,
        capabilities: ["aerial_surveillance", "thermal_detection", "real_time_monitoring"],
      },
      {
        name: "Amazon Rainforest Station",
        location: { latitude: -3.4653, longitude: -62.2159, region: "Amazon" },
        type: "weather_station" as const,
        status: "active" as const,
        capabilities: ["humidity", "temperature", "rainfall", "wind"],
      },
    ];

    const stationIds = [];
    for (const station of stations) {
      const id = await ctx.db.insert("monitoringStations", {
        ...station,
        lastUpdate: Date.now(),
      });
      stationIds.push(id);
    }

    return { message: `Initialized ${stations.length} monitoring stations`, stationIds };
  },
});
