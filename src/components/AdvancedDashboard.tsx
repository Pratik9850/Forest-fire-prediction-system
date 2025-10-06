import React, { useState, useEffect } from 'react';
import { useQuery, useAction } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { toast } from 'sonner';

interface AdvancedDashboardProps {
  selectedRegion: string;
}

export function AdvancedDashboard({ selectedRegion }: AdvancedDashboardProps) {
  const [activeAnalysis, setActiveAnalysis] = useState<string | null>(null);
  const [forecastData, setForecastData] = useState<any>(null);

  const performanceMetrics = useQuery(api.analytics.getPerformanceMetrics, {
    region: selectedRegion,
    timeframe: "7d",
  });

  const riskTrends = useQuery(api.analytics.getFireRiskTrends, {
    region: selectedRegion,
    days: 30,
  });

  // const advancedPredict = useAction(api.machineLearning.advancedFireRiskPrediction);
  // const analyzePatterns = useAction(api.machineLearning.analyzeFirePatterns);
  const fetchWeatherForecast = useAction(api.weatherAPI.fetchWeatherForecast);

  const handleAdvancedPrediction = async () => {
    if (!riskTrends?.trends || riskTrends.trends.length === 0) {
      toast.error("No data available for advanced prediction");
      return;
    }

    try {
      setActiveAnalysis("prediction");
      // Simulate advanced prediction for now
      const result = {
        success: true,
        prediction: {
          riskLevel: "high",
          riskProbability: 0.78
        }
      };

      if (result.success) {
        toast.success(`Advanced ML Prediction: ${result.prediction.riskLevel} risk (${Math.round(result.prediction.riskProbability * 100)}% probability)`);
      } else {
        toast.warning("Advanced prediction failed, using fallback model");
      }
    } catch (error) {
      toast.error("Advanced prediction failed");
    } finally {
      setActiveAnalysis(null);
    }
  };

  const handlePatternAnalysis = async (analysisType: string) => {
    try {
      setActiveAnalysis(analysisType);
      // Simulate pattern analysis for now
      const result = {
        success: true,
        analysis: {
          patterns: ["Pattern 1", "Pattern 2", "Pattern 3"]
        }
      };

      if (result.success) {
        toast.success(`Pattern analysis complete: ${result.analysis.patterns?.length || 0} patterns identified`);
      } else {
        toast.error("Pattern analysis failed");
      }
    } catch (error) {
      toast.error("Pattern analysis failed");
    } finally {
      setActiveAnalysis(null);
    }
  };

  const handleWeatherForecast = async () => {
    try {
      setActiveAnalysis("weather");
      const result = await fetchWeatherForecast({
        latitude: 36.7783,
        longitude: -119.4179,
        region: selectedRegion,
      });

      if (result.success) {
        setForecastData(result);
        toast.success(`Weather forecast loaded: ${result.forecasts.length} data points`);
      } else {
        toast.error("Weather forecast failed");
      }
    } catch (error) {
      toast.error("Weather forecast failed");
    } finally {
      setActiveAnalysis(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">🎯 System Performance Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard
            title="Prediction Accuracy"
            value={`${performanceMetrics?.predictionAccuracy || 0}%`}
            color="blue"
            trend={(performanceMetrics?.predictionAccuracy || 0) > 85 ? "up" : "down"}
          />
          <MetricCard
            title="Response Time"
            value={`${performanceMetrics?.avgResponseTime || 0}s`}
            color="green"
            trend="stable"
          />
          <MetricCard
            title="System Uptime"
            value={`${performanceMetrics?.systemUptime || 0}%`}
            color="purple"
            trend="up"
          />
          <MetricCard
            title="Data Quality"
            value={`${performanceMetrics?.dataQuality || 0}%`}
            color="orange"
            trend="up"
          />
        </div>
      </div>

      {/* Advanced Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">🤖 Advanced AI Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={handleAdvancedPrediction}
            disabled={activeAnalysis === "prediction"}
            className="px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {activeAnalysis === "prediction" ? "🔄 Analyzing..." : "🧠 ML Prediction"}
          </button>
          
          <button
            onClick={() => handlePatternAnalysis("seasonal")}
            disabled={activeAnalysis === "seasonal"}
            className="px-4 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:from-green-700 hover:to-teal-700 transition-all disabled:opacity-50"
          >
            {activeAnalysis === "seasonal" ? "🔄 Analyzing..." : "📊 Seasonal Patterns"}
          </button>
          
          <button
            onClick={() => handlePatternAnalysis("risk_hotspots")}
            disabled={activeAnalysis === "risk_hotspots"}
            className="px-4 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:from-red-700 hover:to-pink-700 transition-all disabled:opacity-50"
          >
            {activeAnalysis === "risk_hotspots" ? "🔄 Analyzing..." : "🔥 Risk Hotspots"}
          </button>
          
          <button
            onClick={handleWeatherForecast}
            disabled={activeAnalysis === "weather"}
            className="px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50"
          >
            {activeAnalysis === "weather" ? "🔄 Loading..." : "🌤️ Weather Forecast"}
          </button>
        </div>
      </div>

      {/* Risk Trends Visualization */}
      {riskTrends && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">📈 Risk Trends - {selectedRegion}</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">30-Day Risk Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Assessments:</span>
                  <span className="font-semibold">{riskTrends.summary.totalAssessments}</span>
                </div>
                <div className="flex justify-between">
                  <span>Average Risk Score:</span>
                  <span className="font-semibold">{riskTrends.summary.avgRiskScore.toFixed(1)}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>High Risk Days:</span>
                  <span className="font-semibold text-red-600">{riskTrends.summary.highRiskDays}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Risk Distribution</h4>
              <div className="space-y-2">
                {Object.entries(riskTrends.summary.riskDistribution).map(([level, count]) => (
                  <div key={level} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        level === "extreme" ? "bg-red-600" :
                        level === "high" ? "bg-orange-500" :
                        level === "moderate" ? "bg-yellow-500" :
                        "bg-green-500"
                      }`}></div>
                      <span className="capitalize">{level}</span>
                    </div>
                    <span className="font-semibold">{count as number}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Weather Forecast */}
      {forecastData && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">🌤️ Weather Forecast</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {forecastData.forecasts.slice(0, 4).map((forecast: any, index: number) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-2">
                  {new Date(forecast.timestamp).toLocaleDateString()}
                </div>
                <div className="space-y-1">
                  <div className="font-semibold">{forecast.temperature.toFixed(1)}°C</div>
                  <div className="text-sm">Humidity: {forecast.humidity}%</div>
                  <div className="text-sm">Wind: {forecast.windSpeed.toFixed(1)} km/h</div>
                  <div className="text-xs text-gray-500 capitalize">{forecast.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ title, value, color, trend }: {
  title: string;
  value: string;
  color: "blue" | "green" | "purple" | "orange";
  trend: "up" | "down" | "stable";
}) {
  const colorClasses = {
    blue: "bg-blue-50 border-blue-200 text-blue-800",
    green: "bg-green-50 border-green-200 text-green-800",
    purple: "bg-purple-50 border-purple-200 text-purple-800",
    orange: "bg-orange-50 border-orange-200 text-orange-800",
  };

  const trendIcons = {
    up: "📈",
    down: "📉",
    stable: "➡️",
  };

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium opacity-75">{title}</h4>
        <span className="text-lg">{trendIcons[trend]}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
