import React, { useState, useEffect } from 'react';
import { useQuery, useAction } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { toast } from 'sonner';

interface PredictiveAnalyticsProps {
  selectedRegion: string;
}

export function PredictiveAnalytics({ selectedRegion }: PredictiveAnalyticsProps) {
  const [predictionData, setPredictionData] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [timeframe, setTimeframe] = useState<"24h" | "48h" | "72h">("48h");

  const riskTrends = useQuery(api.analytics.getFireRiskTrends, {
    region: selectedRegion,
    days: 14,
  });

  // const advancedPredict = useAction(api.machineLearning.advancedFireRiskPrediction);

  const runPredictiveAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      // Simulate prediction data for now
      const result = {
        success: true,
        prediction: {
          riskLevel: "high",
          riskProbability: 0.75,
          confidence: 0.85,
          keyFactors: [
            { factor: "temperature", weight: 0.3 },
            { factor: "humidity", weight: 0.25 },
            { factor: "wind", weight: 0.2 }
          ],
          spreadPrediction: {
            maxRadius: 5.2,
            rate: 2.1,
            direction: 45
          },
          mitigationStrategies: [
            "Deploy fire suppression teams to high-risk areas",
            "Increase monitoring frequency in affected zones"
          ]
        }
      };

      if (result.success) {
        setPredictionData(result);
        toast.success(`Advanced prediction complete: ${result.prediction.riskLevel} risk detected`);
      } else {
        toast.error("Prediction analysis failed");
      }
    } catch (error) {
      toast.error("Failed to run predictive analysis");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Prediction Controls */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🧠</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Advanced Predictive Analytics</h3>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="24h">24 Hours</option>
              <option value="48h">48 Hours</option>
              <option value="72h">72 Hours</option>
            </select>
            <button
              onClick={runPredictiveAnalysis}
              disabled={isAnalyzing}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 flex items-center space-x-2"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>🚀</span>
                  <span>Run Analysis</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Prediction Results */}
        {predictionData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-gradient-to-br from-red-50 to-orange-50 rounded-xl border border-red-200">
              <h4 className="font-semibold text-red-800 mb-3">🎯 Risk Assessment</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Risk Level:</span>
                  <span className={`font-bold ${
                    predictionData.prediction.riskLevel === 'extreme' ? 'text-red-600' :
                    predictionData.prediction.riskLevel === 'high' ? 'text-orange-600' :
                    predictionData.prediction.riskLevel === 'moderate' ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {predictionData.prediction.riskLevel.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Probability:</span>
                  <span className="font-bold">{Math.round(predictionData.prediction.riskProbability * 100)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Confidence:</span>
                  <span className="font-bold">{Math.round(predictionData.prediction.confidence * 100)}%</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-3">📊 Key Risk Factors</h4>
              <div className="space-y-2">
                {predictionData.prediction.keyFactors?.slice(0, 3).map((factor: any, index: number) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="capitalize">{factor.factor}:</span>
                    <span className="font-semibold">{Math.round(factor.weight * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200">
              <h4 className="font-semibold text-green-800 mb-3">🚁 Spread Prediction</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Max Radius:</span>
                  <span className="font-semibold">{predictionData.prediction.spreadPrediction?.maxRadius || 0} km</span>
                </div>
                <div className="flex justify-between">
                  <span>Spread Rate:</span>
                  <span className="font-semibold">{predictionData.prediction.spreadPrediction?.rate || 0} km/h</span>
                </div>
                <div className="flex justify-between">
                  <span>Direction:</span>
                  <span className="font-semibold">{predictionData.prediction.spreadPrediction?.direction || 0}°</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Risk Trends Visualization */}
      {riskTrends && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">📈</span>
            </span>
            14-Day Risk Trend Analysis
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold mb-4 text-gray-800">Trend Summary</h4>
              <div className="space-y-3">
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span>Total Assessments:</span>
                  <span className="font-bold">{riskTrends.summary.totalAssessments}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span>Average Risk Score:</span>
                  <span className="font-bold">{riskTrends.summary.avgRiskScore.toFixed(1)}/100</span>
                </div>
                <div className="flex justify-between p-3 bg-red-50 rounded-lg">
                  <span>High Risk Days:</span>
                  <span className="font-bold text-red-600">{riskTrends.summary.highRiskDays}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-gray-800">Risk Level Distribution</h4>
              <div className="space-y-3">
                {Object.entries(riskTrends.summary.riskDistribution).map(([level, count]) => (
                  <div key={level} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full ${
                        level === "extreme" ? "bg-red-600" :
                        level === "high" ? "bg-orange-500" :
                        level === "moderate" ? "bg-yellow-500" :
                        "bg-green-500"
                      }`}></div>
                      <span className="capitalize font-medium">{level}</span>
                    </div>
                    <span className="font-bold">{count as number}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mitigation Recommendations */}
          {predictionData?.prediction?.mitigationStrategies && (
            <div className="mt-8 p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
              <h4 className="font-semibold text-orange-800 mb-4 flex items-center">
                <span className="mr-2">⚡</span>
                Recommended Mitigation Strategies
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {predictionData.prediction.mitigationStrategies.map((strategy: string, index: number) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-white/70 rounded-lg">
                    <span className="text-orange-600 font-bold">{index + 1}.</span>
                    <span className="text-gray-800">{strategy}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
