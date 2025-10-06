import React, { useState } from 'react';
import { useQuery, useAction, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { toast } from 'sonner';

interface EmergencyResponseProps {
  selectedRegion: string;
}

export function EmergencyResponse({ selectedRegion }: EmergencyResponseProps) {
  const [activeIncident, setActiveIncident] = useState<string | null>(null);
  const [responseTeams, setResponseTeams] = useState<any[]>([]);

  const criticalAlerts = useQuery(api.fireRisk.getAlerts, {
    unreadOnly: false,
    limit: 20,
  })?.filter(alert => alert.priority === "critical" || alert.priority === "emergency");

  const activeIncidents = useQuery(api.fireRisk.getFireIncidents, {
    region: selectedRegion,
    limit: 10,
  })?.filter(incident => incident.status === "detected" || incident.status === "confirmed");

  const sendEmergencyNotification = useAction(api.notifications.sendEmergencyNotification);
  const createAlert = useMutation(api.notifications.createAdvancedAlert);

  const handleEmergencyResponse = async (incidentId: string, responseType: string) => {
    try {
      switch (responseType) {
        case "evacuate":
          await createAlert({
            type: "evacuation_notice",
            priority: "emergency",
            title: "EVACUATION ORDER",
            message: `Immediate evacuation required for incident ${incidentId}. Follow designated evacuation routes.`,
            location: {
              latitude: 36.7783,
              longitude: -119.4179,
              region: selectedRegion,
            },
            affectedRadius: 15,
            estimatedImpact: "High - Immediate danger to life and property",
            recommendedActions: [
              "Evacuate immediately via designated routes",
              "Take essential items only",
              "Follow emergency services instructions",
              "Do not return until all-clear is given"
            ],
          });
          toast.success("Evacuation order issued");
          break;
        
        case "deploy":
          setResponseTeams(prev => [...prev, {
            id: Date.now(),
            type: "Fire Suppression Team",
            status: "Deployed",
            location: selectedRegion,
            timestamp: Date.now(),
          }]);
          toast.success("Emergency response team deployed");
          break;
        
        case "notify":
          // Simulate emergency notification
          toast.success("Emergency notifications sent to all affected areas");
          break;
      }
    } catch (error) {
      toast.error("Emergency response action failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* Emergency Command Center */}
      <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl border-l-4 border-red-500 p-6 shadow-lg">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center mr-4">
            <span className="text-white font-bold">🚨</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-red-800">Emergency Response Command Center</h2>
            <p className="text-red-600">Real-time incident management and emergency coordination</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/70 p-4 rounded-xl">
            <h3 className="font-semibold text-red-800 mb-2">🔥 Active Incidents</h3>
            <div className="text-3xl font-bold text-red-600">{activeIncidents?.length || 0}</div>
            <p className="text-sm text-red-600">Requiring immediate attention</p>
          </div>
          <div className="bg-white/70 p-4 rounded-xl">
            <h3 className="font-semibold text-orange-800 mb-2">⚠️ Critical Alerts</h3>
            <div className="text-3xl font-bold text-orange-600">{criticalAlerts?.length || 0}</div>
            <p className="text-sm text-orange-600">High priority notifications</p>
          </div>
          <div className="bg-white/70 p-4 rounded-xl">
            <h3 className="font-semibold text-green-800 mb-2">🚁 Response Teams</h3>
            <div className="text-3xl font-bold text-green-600">{responseTeams.length}</div>
            <p className="text-sm text-green-600">Currently deployed</p>
          </div>
        </div>
      </div>

      {/* Active Incidents Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">🔥</span>
            </span>
            Active Fire Incidents
          </h3>
          
          <div className="space-y-4">
            {activeIncidents?.map((incident) => (
              <div key={incident._id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{incident.location.region}</h4>
                    <p className="text-sm text-gray-600">
                      {incident.location.latitude.toFixed(3)}, {incident.location.longitude.toFixed(3)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    incident.severity === "extreme" ? "bg-red-600 text-white" :
                    incident.severity === "major" ? "bg-orange-600 text-white" :
                    "bg-yellow-600 text-white"
                  }`}>
                    {incident.severity.toUpperCase()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <span className="text-gray-600">Size:</span>
                    <span className="font-semibold ml-2">{incident.size.toFixed(1)} ha</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <span className="font-semibold ml-2 capitalize">{incident.status}</span>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEmergencyResponse(incident._id, "evacuate")}
                    className="flex-1 px-3 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                  >
                    🚨 Evacuate
                  </button>
                  <button
                    onClick={() => handleEmergencyResponse(incident._id, "deploy")}
                    className="flex-1 px-3 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    🚁 Deploy Team
                  </button>
                  <button
                    onClick={() => handleEmergencyResponse(incident._id, "notify")}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    📢 Notify
                  </button>
                </div>
              </div>
            )) || (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">✅</div>
                <p>No active incidents</p>
                <p className="text-sm">All areas secure</p>
              </div>
            )}
          </div>
        </div>

        {/* Response Teams */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">🚁</span>
            </span>
            Deployed Response Teams
          </h3>
          
          <div className="space-y-4">
            {responseTeams.map((team) => (
              <div key={team.id} className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{team.type}</h4>
                  <span className="px-2 py-1 bg-green-600 text-white text-xs font-bold rounded-full">
                    {team.status}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  <p>📍 Location: {team.location}</p>
                  <p>⏰ Deployed: {new Date(team.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
            
            {responseTeams.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">🚁</div>
                <p>No teams currently deployed</p>
                <p className="text-sm">Ready for emergency response</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Critical Alerts */}
      {criticalAlerts && criticalAlerts.length > 0 && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-red-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">⚠️</span>
            </span>
            Critical Alert Management
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {criticalAlerts.slice(0, 6).map((alert) => (
              <div key={alert._id} className="p-4 border-l-4 border-red-500 bg-red-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-red-800">{alert.title}</h4>
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    alert.priority === "emergency" ? "bg-red-600 text-white" :
                    "bg-orange-600 text-white"
                  }`}>
                    {alert.priority.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-red-700 mb-2">{alert.message}</p>
                <div className="text-xs text-red-600">
                  📍 {alert.location.region} • ⏰ {new Date(alert.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
