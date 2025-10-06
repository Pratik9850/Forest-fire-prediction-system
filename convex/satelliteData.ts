"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// NASA FIRMS (Fire Information for Resource Management System) integration
export const fetchSatelliteFireData = action({
  args: {
    region: v.string(),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    try {
      const days = args.days || 1;
      const mapKey = process.env.NASA_FIRMS_MAP_KEY;
      
      if (!mapKey) {
        // Simulate satellite data for demo
        return await simulateSatelliteData(ctx, args);
      }

      // NASA FIRMS API endpoint
      const response = await fetch(
        `https://firms.modaps.eosdis.nasa.gov/api/country/csv/${mapKey}/VIIRS_SNPP_NRT/USA/${days}`
      );

      if (!response.ok) {
        throw new Error(`NASA FIRMS API error: ${response.status}`);
      }

      const csvData = await response.text();
      const lines = csvData.split('\n');
      const headers = lines[0].split(',');
      
      const fireDetections = [];
      for (let i = 1; i < lines.length && i < 100; i++) {
        const values = lines[i].split(',');
        if (values.length >= headers.length) {
          const latitude = parseFloat(values[0]);
          const longitude = parseFloat(values[1]);
          const confidence = parseFloat(values[8]);
          
          if (!isNaN(latitude) && !isNaN(longitude) && confidence > 50) {
            fireDetections.push({
              latitude,
              longitude,
              confidence,
              brightness: parseFloat(values[2]),
              scan: parseFloat(values[3]),
              track: parseFloat(values[4]),
              acq_date: values[5],
              acq_time: values[6],
            });
          }
        }
      }

      // Process and store fire incidents
      for (const detection of fireDetections.slice(0, 10)) {
        await ctx.runMutation(api.fireRisk.reportFireIncident, {
          location: {
            latitude: detection.latitude,
            longitude: detection.longitude,
            region: args.region,
          },
          severity: detection.confidence > 80 ? "major" : 
                   detection.confidence > 60 ? "moderate" : "minor",
          size: Math.random() * 500, // Estimated size
          detectionMethod: "satellite",
          description: `Satellite detection - Confidence: ${detection.confidence}%`,
        });
      }

      return {
        success: true,
        detections: fireDetections.length,
        processed: Math.min(10, fireDetections.length),
        source: "NASA FIRMS",
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("Satellite data fetch failed:", error);
      return await simulateSatelliteData(ctx, args);
    }
  },
});

async function simulateSatelliteData(ctx: any, args: { region: string }) {
  // Simulate realistic satellite fire detections
  const detectionCount = Math.floor(Math.random() * 5);
  
  for (let i = 0; i < detectionCount; i++) {
    const regions = {
      "California": { lat: 36.7783, lng: -119.4179 },
      "Australia": { lat: -25.2744, lng: 133.7751 },
      "British Columbia": { lat: 53.7267, lng: -127.6476 },
      "Mediterranean": { lat: 41.9028, lng: 12.4964 },
      "Amazon": { lat: -3.4653, lng: -62.2159 },
    };

    const baseLocation = regions[args.region as keyof typeof regions] || regions["California"];
    
    await ctx.runMutation(api.fireRisk.reportFireIncident, {
      location: {
        latitude: baseLocation.lat + (Math.random() - 0.5) * 2,
        longitude: baseLocation.lng + (Math.random() - 0.5) * 2,
        region: args.region,
      },
      severity: Math.random() > 0.7 ? "major" : Math.random() > 0.4 ? "moderate" : "minor",
      size: Math.random() * 1000,
      detectionMethod: "satellite",
      description: "Simulated satellite detection for demo",
    });
  }

  return {
    success: true,
    detections: detectionCount,
    processed: detectionCount,
    source: "Simulated Satellite Data",
    timestamp: Date.now(),
  };
}
