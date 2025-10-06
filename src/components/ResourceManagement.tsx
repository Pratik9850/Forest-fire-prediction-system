import React, { useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';

interface ResourceManagementProps {
  selectedRegion: string;
}

export function ResourceManagement({ selectedRegion }: ResourceManagementProps) {
  const [selectedResource, setSelectedResource] = useState<string | null>(null);

  const monitoringStations = useQuery(api.fireRisk.getMonitoringStations, {
    region: selectedRegion,
  });

  // Simulated resource data
  const resources = {
    aircraft: [
      { id: 1, type: "Fire Helicopter", status: "Available", location: "Base Alpha", capacity: "2000L", crew: 4 },
      { id: 2, type: "Water Bomber", status: "Deployed", location: "Sector 7", capacity: "8000L", crew: 2 },
      { id: 3, type: "Surveillance Drone", status: "Available", location: "Base Beta", capacity: "N/A", crew: 0 },
    ],
    groundTeams: [
      { id: 1, type: "Hotshot Crew", status: "Available", location: "Station 1", members: 20, equipment: "Full" },
      { id: 2, type: "Engine Company", status: "Deployed", location: "Highway 101", members: 6, equipment: "Standard" },
      { id: 3, type: "Bulldozer Team", status: "Maintenance", location: "Depot C", members: 3, equipment: "Heavy" },
    ],
    equipment: [
      { id: 1, type: "Fire Engine", status: "Available", location: "Station 1", condition: "Excellent" },
      { id: 2, type: "Water Tender", status: "Deployed", location: "Zone 3", condition: "Good" },
      { id: 3, type: "Command Vehicle", status: "Available", location: "HQ", condition: "Excellent" },
    ],
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "available": return "bg-green-100 text-green-800 border-green-200";
      case "deployed": return "bg-orange-100 text-orange-800 border-orange-200";
      case "maintenance": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Resource Overview */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-4">
            <span className="text-white font-bold">🚁</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Resource Management Center</h2>
            <p className="text-gray-600">Coordinate and deploy emergency response resources</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2">✈️ Aircraft</h3>
            <div className="text-3xl font-bold text-blue-600">{resources.aircraft.length}</div>
            <p className="text-sm text-blue-600">
              {resources.aircraft.filter(a => a.status === "Available").length} available
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
            <h3 className="font-semibold text-green-800 mb-2">👥 Ground Teams</h3>
            <div className="text-3xl font-bold text-green-600">{resources.groundTeams.length}</div>
            <p className="text-sm text-green-600">
              {resources.groundTeams.filter(t => t.status === "Available").length} available
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-2">🚒 Equipment</h3>
            <div className="text-3xl font-bold text-purple-600">{resources.equipment.length}</div>
            <p className="text-sm text-purple-600">
              {resources.equipment.filter(e => e.status === "Available").length} available
            </p>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-xl border border-orange-200">
            <h3 className="font-semibold text-orange-800 mb-2">📡 Sensors</h3>
            <div className="text-3xl font-bold text-orange-600">{monitoringStations?.length || 0}</div>
            <p className="text-sm text-orange-600">
              {monitoringStations?.filter(s => s.status === "active").length || 0} active
            </p>
          </div>
        </div>
      </div>

      {/* Resource Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Aircraft Resources */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">✈️</span>
            </span>
            Aircraft Fleet
          </h3>
          
          <div className="space-y-4">
            {resources.aircraft.map((aircraft) => (
              <div key={aircraft.id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{aircraft.type}</h4>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(aircraft.status)}`}>
                    {aircraft.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>📍 Location: <span className="font-semibold">{aircraft.location}</span></div>
                  <div>💧 Capacity: <span className="font-semibold">{aircraft.capacity}</span></div>
                  <div>👥 Crew: <span className="font-semibold">{aircraft.crew}</span></div>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700">
                      Deploy
                    </button>
                    <button className="px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700">
                      Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ground Teams */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">👥</span>
            </span>
            Ground Response Teams
          </h3>
          
          <div className="space-y-4">
            {resources.groundTeams.map((team) => (
              <div key={team.id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{team.type}</h4>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(team.status)}`}>
                    {team.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>📍 Location: <span className="font-semibold">{team.location}</span></div>
                  <div>👥 Members: <span className="font-semibold">{team.members}</span></div>
                  <div>🛠️ Equipment: <span className="font-semibold">{team.equipment}</span></div>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700">
                      Deploy
                    </button>
                    <button className="px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700">
                      Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Equipment and Monitoring Stations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Equipment */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">🚒</span>
            </span>
            Fire Equipment
          </h3>
          
          <div className="space-y-4">
            {resources.equipment.map((equipment) => (
              <div key={equipment.id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{equipment.type}</h4>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(equipment.status)}`}>
                    {equipment.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>📍 Location: <span className="font-semibold">{equipment.location}</span></div>
                  <div>🔧 Condition: <span className="font-semibold">{equipment.condition}</span></div>
                  <div className="col-span-2 flex space-x-2">
                    <button className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700">
                      Deploy
                    </button>
                    <button className="px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700">
                      Maintenance
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monitoring Stations */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-sm">📡</span>
            </span>
            Monitoring Network
          </h3>
          
          <div className="space-y-4">
            {monitoringStations?.slice(0, 4).map((station) => (
              <div key={station._id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{station.name}</h4>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(station.status)}`}>
                    {station.status}
                  </span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>📍 {station.location.region}</div>
                  <div>🔧 Type: {station.type.replace('_', ' ')}</div>
                  <div>⏰ Last Update: {new Date(station.lastUpdate).toLocaleString()}</div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {station.capabilities.slice(0, 3).map((capability: string) => (
                      <span key={capability} className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded">
                        {capability.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )) || (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">📡</div>
                <p>No monitoring stations</p>
                <p className="text-sm">Initialize network to begin monitoring</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
