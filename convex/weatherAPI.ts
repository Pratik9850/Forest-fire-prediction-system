"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Real-time weather data integration
export const fetchRealTimeWeatherData = action({
  args: {
    latitude: v.number(),
    longitude: v.number(),
    region: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      // Using OpenWeatherMap API (free tier available)
      const apiKey = process.env.OPENWEATHER_API_KEY;
      if (!apiKey) {
        throw new Error("OpenWeatherMap API key not configured");
      }

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${args.latitude}&lon=${args.longitude}&appid=${apiKey}&units=metric`
      );

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const weatherData = await response.json();

      // Transform API data to our format
      const environmentalData = {
        location: {
          latitude: args.latitude,
          longitude: args.longitude,
          region: args.region,
        },
        temperature: weatherData.main.temp,
        humidity: weatherData.main.humidity,
        windSpeed: weatherData.wind.speed * 3.6, // Convert m/s to km/h
        windDirection: weatherData.wind.deg || 0,
        soilMoisture: Math.max(0, 100 - weatherData.main.humidity), // Estimated
        vegetationDryness: Math.min(100, Math.max(0, 
          (weatherData.main.temp - 10) * 2 + (100 - weatherData.main.humidity)
        )),
      };

      // Store the real weather data
      await ctx.runMutation(api.fireRisk.addEnvironmentalData, environmentalData);

      return {
        success: true,
        data: environmentalData,
        source: "OpenWeatherMap",
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("Weather API fetch failed:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: Date.now(),
      };
    }
  },
});

// Fetch weather forecast for predictive analysis
export const fetchWeatherForecast = action({
  args: {
    latitude: v.number(),
    longitude: v.number(),
    region: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const apiKey = process.env.OPENWEATHER_API_KEY;
      if (!apiKey) {
        throw new Error("OpenWeatherMap API key not configured");
      }

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${args.latitude}&lon=${args.longitude}&appid=${apiKey}&units=metric`
      );

      if (!response.ok) {
        throw new Error(`Forecast API error: ${response.status}`);
      }

      const forecastData = await response.json();

      // Process 5-day forecast data
      const forecasts = forecastData.list.slice(0, 8).map((item: any) => ({
        timestamp: item.dt * 1000,
        temperature: item.main.temp,
        humidity: item.main.humidity,
        windSpeed: item.wind.speed * 3.6,
        windDirection: item.wind.deg || 0,
        description: item.weather[0].description,
      }));

      return {
        success: true,
        forecasts,
        location: args,
        source: "OpenWeatherMap Forecast",
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("Forecast API fetch failed:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: Date.now(),
      };
    }
  },
});
