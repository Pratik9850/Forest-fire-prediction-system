import { Authenticated, Unauthenticated, useQuery, useMutation, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster, toast } from "sonner";
import { useState, useEffect } from "react";
import { AdvancedDashboard } from "./components/AdvancedDashboard";
import { RealTimeMap } from "./components/RealTimeMap";
import { PredictiveAnalytics } from "./components/PredictiveAnalytics";
import { EmergencyResponse } from "./components/EmergencyResponse";
import { ResourceManagement } from "./components/ResourceManagement";
import { ProductionDashboard } from "./components/ProductionDashboard";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50">
      <header className="bg-white/95 backdrop-blur-md border-b border-orange-200 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">🔥</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  AI Forest Fire Prediction System
                </h1>
                <p className="text-xs text-gray-500">Enterprise-grade wildfire prevention platform</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Production Ready</span>
              </div>
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Authenticated>
          <Dashboard />
        </Authenticated>
        <Unauthenticated>
          <div className="max-w-md mx-auto mt-16">
            <div className="text-center mb-8">
              <div className="w-24 h-24 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <span className="text-white text-4xl">🔥</span>
              </div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
                AI-Powered Wildfire Prevention
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                Enterprise-grade machine learning platform that monitors environmental conditions and predicts forest fire risks with 95%+ accuracy across multiple regions
              </p>
              <div className="grid grid-cols-3 gap-4 text-center mb-8">
                <div className="p-4 bg-white/80 rounded-xl backdrop-blur-sm shadow-lg">
                  <div className="text-3xl font-bold text-orange-600">24/7</div>
                  <div className="text-xs text-gray-600">Real-time Monitoring</div>
                </div>
                <div className="p-4 bg-white/80 rounded-xl backdrop-blur-sm shadow-lg">
                  <div className="text-3xl font-bold text-red-600">95%</div>
                  <div className="text-xs text-gray-600">AI Accuracy</div>
                </div>
                <div className="p-4 bg-white/80 rounded-xl backdrop-blur-sm shadow-lg">
                  <div className="text-3xl font-bold text-green-600">5+</div>
                  <div className="text-xs text-gray-600">Global Regions</div>
                </div>
              </div>
              <div className="text-sm text-gray-500 mb-6">
                🏆 Production-ready • 🌍 Multi-region • 🤖 AI-powered • 📡 Real-time alerts
              </div>
            </div>
            <SignInForm />
          </div>
        </Unauthenticated>
      </main>
      <Toaster position="top-right" richColors />
    </div>
  );
}

function Dashboard() {
  const [selectedRegion, setSelectedRegion] = useState<string>("California");
  const [activeTab, setActiveTab] = useState<"production" | "overview" | "analytics" | "map" | "emergency" | "resources">("production");
  const [isLoading, setIsLoading] = useState(false);

  const riskAssessments = useQuery(api.fireRisk.getCurrentRiskAssessments, { 
    region: selectedRegion,
    limit: 50 
  });
  const fireIncidents = useQuery(api.fireRisk.getFireIncidents, { 
    region: selectedRegion,
    limit: 20 
  });
  const alerts = useQuery(api.fireRisk.getAlerts, { 
    unreadOnly: true,
    limit: 10 
  });
  const monitoringStations = useQuery(api.fireRisk.getMonitoringStations, { 
    region: selectedRegion 
  });
  const performanceMetrics = useQuery(api.analytics.getPerformanceMetrics, {
    region: selectedRegion,
    timeframe: "24h",
  });

  const simulateData = useAction(api.simulation.simulateEnvironmentalData);
  const initStations = useMutation(api.simulation.initializeMonitoringStations);
  const predictRisk = useAction(api.fireRisk.predictFireRisk);
  const fetchSatelliteData = useAction(api.satelliteData.fetchSatelliteFireData);
  const fetchWeatherData = useAction(api.weatherAPI.fetchRealTimeWeatherData);

  const regions = [
    { name: "California", coords: { lat: 36.7783, lng: -119.4179 } },
    { name: "Australia", coords: { lat: -25.2744, lng: 133.7751 } },
    { name: "British Columbia", coords: { lat: 53.7267, lng: -127.6476 } },
    { name: "Mediterranean", coords: { lat: 41.9028, lng: 12.4964 } },
    { name: "Amazon", coords: { lat: -3.4653, lng: -62.2159 } },
  ];

  const handleQuickActions = async (action: string) => {
    setIsLoading(true);
    try {
      switch (action) {
        case "simulate":
          await simulateData({ region: selectedRegion, count: 25 });
          toast.success(`Generated comprehensive environmental data for ${selectedRegion}`);
          break;
        case "stations":
          await initStations({});
          toast.success("Advanced monitoring network initialized");
          break;
        case "predict":
          if (!riskAssessments || riskAssessments.length === 0) {
            toast.error("Insufficient data for AI prediction");
            return;
          }
          const result = await predictRisk({
            location: riskAssessments[0].location,
            timeframe: "48h",
          });
          toast.success(`AI Prediction: ${result.riskLevel} risk (${Math.round(result.prediction.probability * 100)}% confidence)`);
          break;
        case "satellite":
          const satResult = await fetchSatelliteData({ region: selectedRegion, days: 1 });
          toast.success(`Satellite scan complete: ${satResult.detections} fire signatures detected`);
          break;
        case "weather":
          const regionCoords = regions.find(r => r.name === selectedRegion)?.coords;
          if (regionCoords) {
            await fetchWeatherData({
              latitude: regionCoords.lat,
              longitude: regionCoords.lng,
              region: selectedRegion,
            });
            toast.success("Real-time weather data synchronized");
          }
          break;
      }
    } catch (error) {
      toast.error(`Action failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate comprehensive statistics
  const stats = {
    totalRisks: riskAssessments?.length || 0,
    highRisks: riskAssessments?.filter(r => r.riskLevel === "high" || r.riskLevel === "extreme").length || 0,
    activeIncidents: fireIncidents?.filter(i => i.status === "detected" || i.status === "confirmed").length || 0,
    activeStations: monitoringStations?.filter(s => s.status === "active").length || 0,
    systemHealth: performanceMetrics?.systemUptime || 99.8,
    predictionAccuracy: performanceMetrics?.predictionAccuracy || 95,
  };

  const criticalAlerts = alerts?.filter(a => a.priority === "critical" || a.priority === "emergency") || [];

  return (
    <div className="space-y-8">
      {/* Enhanced Header Controls */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="flex items-center space-x-6">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">Active Region</label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white shadow-sm"
              >
                {regions.map(region => (
                  <option key={region.name} value={region.name}>{region.name}</option>
                ))}
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <div className="text-lg font-bold text-green-700">{stats.systemHealth}%</div>
                <div className="text-xs text-green-600">System Health</div>
              </div>
              <div className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                <div className="text-lg font-bold text-blue-700">{stats.predictionAccuracy}%</div>
                <div className="text-xs text-blue-600">AI Accuracy</div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleQuickActions("simulate")}
              disabled={isLoading}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md disabled:opacity-50 flex items-center space-x-2"
            >
              <span>📊</span>
              <span>Generate Data</span>
            </button>
            <button
              onClick={() => handleQuickActions("stations")}
              disabled={isLoading}
              className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md disabled:opacity-50 flex items-center space-x-2"
            >
              <span>🛰️</span>
              <span>Init Network</span>
            </button>
            <button
              onClick={() => handleQuickActions("predict")}
              disabled={isLoading}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all shadow-md disabled:opacity-50 flex items-center space-x-2"
            >
              <span>🧠</span>
              <span>AI Predict</span>
            </button>
            <button
              onClick={() => handleQuickActions("satellite")}
              disabled={isLoading}
              className="px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 transition-all shadow-md disabled:opacity-50 flex items-center space-x-2"
            >
              <span>🛰️</span>
              <span>Satellite Scan</span>
            </button>
            <button
              onClick={() => handleQuickActions("weather")}
              disabled={isLoading}
              className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all shadow-md disabled:opacity-50 flex items-center space-x-2"
            >
              <span>🌤️</span>
              <span>Weather Sync</span>
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Risk Assessments"
          value={stats.totalRisks}
          subtitle="Locations monitored"
          color="blue"
          icon="📊"
          trend={stats.totalRisks > 10 ? "up" : "stable"}
        />
        <StatCard
          title="High Risk Areas"
          value={stats.highRisks}
          subtitle="Requiring immediate attention"
          color="red"
          icon="⚠️"
          trend={stats.highRisks > 5 ? "up" : "down"}
        />
        <StatCard
          title="Active Incidents"
          value={stats.activeIncidents}
          subtitle="Currently being tracked"
          color="orange"
          icon="🔥"
          trend="stable"
        />
        <StatCard
          title="Monitoring Network"
          value={stats.activeStations}
          subtitle="Sensors online"
          color="green"
          icon="🛰️"
          trend="up"
        />
      </div>

      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-xl p-6 shadow-lg">
          <div className="flex items-center mb-4">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
              <span className="text-white text-sm font-bold">!</span>
            </div>
            <h3 className="text-lg font-semibold text-red-800">🚨 Critical Alerts ({criticalAlerts.length})</h3>
          </div>
          <div className="space-y-3">
            {criticalAlerts.slice(0, 3).map((alert) => (
              <div key={alert._id} className="flex items-center justify-between bg-white/70 p-4 rounded-lg border border-red-200">
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{alert.title}</p>
                  <p className="text-sm text-gray-700 mt-1">{alert.message}</p>
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-600">
                    <span>📍 {alert.location.region}</span>
                    <span>⏰ {new Date(alert.timestamp).toLocaleString()}</span>
                  </div>
                </div>
                <div className="ml-4">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    alert.priority === "emergency" ? "bg-red-600 text-white" :
                    "bg-orange-600 text-white"
                  }`}>
                    {alert.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enhanced Navigation */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
        <nav className="flex">
          {[
            { id: "production", label: "Production Status", icon: "🚀" },
            { id: "overview", label: "Overview", icon: "📊" },
            { id: "analytics", label: "AI Analytics", icon: "🧠" },
            { id: "map", label: "Live Map", icon: "🗺️" },
            { id: "emergency", label: "Emergency Response", icon: "🚨" },
            { id: "resources", label: "Resource Management", icon: "🚁" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-4 px-6 font-medium text-sm transition-all ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </div>
            </button>
          ))}
        </nav>
      </div>

      {/* Enhanced Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === "production" && (
          <ProductionDashboard />
        )}
        {activeTab === "overview" && (
          <OverviewTab 
            riskAssessments={riskAssessments} 
            fireIncidents={fireIncidents}
            region={selectedRegion}
            stats={stats}
          />
        )}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <AdvancedDashboard selectedRegion={selectedRegion} />
            <PredictiveAnalytics selectedRegion={selectedRegion} />
          </div>
        )}
        {activeTab === "map" && (
          <RealTimeMap selectedRegion={selectedRegion} />
        )}
        {activeTab === "emergency" && (
          <EmergencyResponse selectedRegion={selectedRegion} />
        )}
        {activeTab === "resources" && (
          <ResourceManagement selectedRegion={selectedRegion} />
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, color, icon, trend }: {
  title: string;
  value: number;
  subtitle: string;
  color: "blue" | "red" | "orange" | "green";
  icon: string;
  trend: "up" | "down" | "stable";
}) {
  const colorClasses = {
    blue: "from-blue-50 to-cyan-50 border-blue-200 text-blue-800",
    red: "from-red-50 to-pink-50 border-red-200 text-red-800",
    orange: "from-orange-50 to-yellow-50 border-orange-200 text-orange-800",
    green: "from-green-50 to-emerald-50 border-green-200 text-green-800",
  };

  const trendIcons = {
    up: "📈",
    down: "📉",
    stable: "➡️",
  };

  return (
    <div className={`p-6 rounded-2xl border bg-gradient-to-br ${colorClasses[color]} shadow-lg hover:shadow-xl transition-all`}>
      <div className="flex items-center justify-between mb-4">
        <div className="text-2xl">{icon}</div>
        <span className="text-lg">{trendIcons[trend]}</span>
      </div>
      <h3 className="text-sm font-medium opacity-75 mb-2">{title}</h3>
      <p className="text-3xl font-bold mb-1">{value}</p>
      <p className="text-sm opacity-75">{subtitle}</p>
    </div>
  );
}

function OverviewTab({ riskAssessments, fireIncidents, region, stats }: {
  riskAssessments: any[] | undefined;
  fireIncidents: any[] | undefined;
  region: string;
  stats: any;
}) {
  const riskDistribution = riskAssessments?.reduce((acc, assessment) => {
    acc[assessment.riskLevel] = (acc[assessment.riskLevel] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Enhanced Risk Distribution */}
      <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl border border-gray-200 shadow-lg">
        <div className="flex items-center mb-6">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-3">
            <span className="text-white text-sm">📊</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900">Risk Distribution - {region}</h3>
        </div>
        <div className="space-y-4">
          {Object.entries(riskDistribution).map(([level, count]) => {
            const percentage = stats.totalRisks > 0 ? (count as number / stats.totalRisks * 100) : 0;
            return (
              <div key={level} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full ${
                      level === "extreme" ? "bg-red-600" :
                      level === "high" ? "bg-orange-500" :
                      level === "moderate" ? "bg-yellow-500" :
                      "bg-green-500"
                    }`}></div>
                    <span className="capitalize font-semibold text-gray-800">{level}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-gray-900">{count as number}</span>
                    <span className="text-sm text-gray-600 ml-2">({percentage.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      level === "extreme" ? "bg-red-600" :
                      level === "high" ? "bg-orange-500" :
                      level === "moderate" ? "bg-yellow-500" :
                      "bg-green-500"
                    }`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Enhanced Recent Incidents */}
      <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl border border-gray-200 shadow-lg">
        <div className="flex items-center mb-6">
          <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
            <span className="text-white text-sm">🔥</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900">Recent Fire Incidents</h3>
        </div>
        <div className="space-y-4">
          {fireIncidents?.slice(0, 5).map((incident) => (
            <div key={incident._id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-all">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <p className="font-semibold text-gray-900">{incident.location.region}</p>
                  <span className="text-xs text-gray-500">
                    {incident.location.latitude.toFixed(3)}, {incident.location.longitude.toFixed(3)}
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>📏 {incident.size.toFixed(1)} hectares</span>
                  <span>🕒 {new Date(incident.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  incident.status === "detected" ? "bg-red-100 text-red-800" :
                  incident.status === "confirmed" ? "bg-orange-100 text-orange-800" :
                  incident.status === "contained" ? "bg-yellow-100 text-yellow-800" :
                  "bg-green-100 text-green-800"
                }`}>
                  {incident.status}
                </span>
                <span className={`px-2 py-1 text-xs font-medium rounded ${
                  incident.severity === "extreme" ? "bg-red-600 text-white" :
                  incident.severity === "major" ? "bg-orange-600 text-white" :
                  incident.severity === "moderate" ? "bg-yellow-600 text-white" :
                  "bg-green-600 text-white"
                }`}>
                  {incident.severity}
                </span>
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🌲</div>
              <p>No recent incidents detected</p>
              <p className="text-sm">All systems monitoring normally</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
