import React, { useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';

export function SystemStatus() {
  const [showDetails, setShowDetails] = useState(false);
  
  const systemHealth = useQuery(api.deployment.getSystemHealth);
  const deploymentReadiness = useQuery(api.deployment.getDeploymentReadiness);
  const systemConfig = useQuery(api.deployment.getSystemConfiguration);

  if (!systemHealth || !deploymentReadiness || !systemConfig) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            deploymentReadiness.ready ? 'bg-green-500' : 'bg-yellow-500'
          }`}>
            <span className="text-white text-sm">
              {deploymentReadiness.ready ? '✅' : '⚠️'}
            </span>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">System Status</h3>
            <p className="text-sm text-gray-600">
              Version {systemConfig.version} • {deploymentReadiness.ready ? 'Production Ready' : 'Configuration Needed'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      {/* Overall Health Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
          <div className="text-3xl font-bold text-blue-600">{systemHealth.overallHealth}%</div>
          <div className="text-sm text-blue-600">System Health</div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200">
          <div className="text-3xl font-bold text-green-600">{deploymentReadiness.score}%</div>
          <div className="text-sm text-green-600">Deployment Score</div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200">
          <div className="text-3xl font-bold text-purple-600">{systemHealth.uptime}%</div>
          <div className="text-sm text-purple-600">Uptime</div>
        </div>
      </div>

      {/* Component Status */}
      {showDetails && (
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-800">Component Health</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(systemHealth.components).map(([key, component]) => (
              <div key={key} className={`p-4 rounded-lg border ${getStatusColor(component.status)}`}>
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</h5>
                  <span className="text-sm font-bold">{component.score}%</span>
                </div>
                <p className="text-sm">{component.message}</p>
              </div>
            ))}
          </div>

          <h4 className="font-semibold text-gray-800 mt-6">Deployment Readiness</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(deploymentReadiness.checks).map(([key, check]) => (
              <div key={key} className={`p-4 rounded-lg border ${getStatusColor(check.status)}`}>
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</h5>
                  <span className="text-sm font-bold">{check.score}%</span>
                </div>
                <p className="text-sm">{check.message}</p>
              </div>
            ))}
          </div>

          {/* Feature Status */}
          <h4 className="font-semibold text-gray-800 mt-6">Features & Integrations</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(systemConfig.features).map(([feature, enabled]) => (
              <div key={feature} className={`p-3 rounded-lg text-center ${
                enabled ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-gray-50 text-gray-600 border border-gray-200'
              }`}>
                <div className="text-lg mb-1">{enabled ? '✅' : '❌'}</div>
                <div className="text-xs font-medium capitalize">
                  {feature.replace(/([A-Z])/g, ' $1')}
                </div>
              </div>
            ))}
          </div>

          {/* Recommendations */}
          {deploymentReadiness.recommendations.length > 0 && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-semibold text-yellow-800 mb-2">⚡ Recommendations</h4>
              <ul className="space-y-1">
                {deploymentReadiness.recommendations.map((rec, index) => (
                  <li key={index} className="text-sm text-yellow-700">• {rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
