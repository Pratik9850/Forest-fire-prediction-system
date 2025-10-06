import React, { useState, useEffect } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';

interface RealTimeMapProps {
  selectedRegion: string;
}

export function RealTimeMap({ selectedRegion }: RealTimeMapProps) {
  const [mapView, setMapView] = useState<'risk' | 'incidents' | 'stations'>('risk');
  
  const riskAssessments = useQuery(api.fireRisk.getCurrentRiskAssessments, {
    region: selectedRegion,
    limit: 50,
  });
  
  const fireIncidents = useQuery(api.fireRisk.getFireIncidents, {
    region: selectedRegion,
    limit: 20,
  });
  
  const monitoringStations = useQuery(api.fireRisk.getMonitoringStations, {
    region: selectedRegion,
  });

  // Simulate map coordinates for different regions
  const regionCoords = {
    "California": { lat: 36.7783, lng: -119.4179, zoom: 6 },
    "Australia": { lat: -25.2744, lng: 133.7751, zoom: 5 },
    "British Columbia": { lat: 53.7267, lng: -127.6476, zoom: 6 },
    "Mediterranean": { lat: 41.9028, lng: 12.4964, zoom: 6 },
    "Amazon": { lat: -3.4653, lng: -62.2159, zoom: 6 },
  };

  const currentRegion = regionCoords[selectedRegion as keyof typeof regionCoords] || regionCoords["California"];

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">🗺️ Real-Time Fire Risk Map - {selectedRegion}</h3>
          <div className="flex space-x-2">
            <button
              onClick={() => setMapView('risk')}
              className={`px-3 py-1 text-sm rounded ${
                mapView === 'risk' 
                  ? 'bg-red-100 text-red-800 border border-red-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Risk Zones
            </button>
            <button
              onClick={() => setMapView('incidents')}
              className={`px-3 py-1 text-sm rounded ${
                mapView === 'incidents' 
                  ? 'bg-orange-100 text-orange-800 border border-orange-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Fire Incidents
            </button>
            <button
              onClick={() => setMapView('stations')}
              className={`px-3 py-1 text-sm rounded ${
                mapView === 'stations' 
                  ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Monitoring Stations
            </button>
          </div>
        </div>
      </div>

      <div className="relative h-96 bg-gradient-to-br from-green-100 to-green-200">
        {/* Simulated Map Background */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🗺️</div>
            <div className="text-lg font-semibold text-gray-700">{selectedRegion}</div>
            <div className="text-sm text-gray-500">
              {currentRegion.lat.toFixed(3)}, {currentRegion.lng.toFixed(3)}
            </div>
          </div>
        </div>

        {/* Risk Assessment Markers */}
        {mapView === 'risk' && riskAssessments && (
          <div className="absolute inset-0">
            {riskAssessments.slice(0, 10).map((assessment, index) => (
              <div
                key={assessment._id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${20 + (index % 5) * 15}%`,
                  top: `${20 + Math.floor(index / 5) * 20}%`,
                }}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 border-white shadow-lg ${
                    assessment.riskLevel === 'extreme' ? 'bg-red-600' :
                    assessment.riskLevel === 'high' ? 'bg-orange-500' :
                    assessment.riskLevel === 'moderate' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  title={`${assessment.riskLevel} risk - ${assessment.riskScore}/100`}
                />
              </div>
            ))}
          </div>
        )}

        {/* Fire Incident Markers */}
        {mapView === 'incidents' && fireIncidents && (
          <div className="absolute inset-0">
            {fireIncidents.slice(0, 8).map((incident, index) => (
              <div
                key={incident._id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${25 + (index % 4) * 20}%`,
                  top: `${25 + Math.floor(index / 4) * 25}%`,
                }}
              >
                <div className="relative">
                  <div className="text-2xl animate-pulse">🔥</div>
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {incident.severity} - {incident.size.toFixed(0)}ha
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Monitoring Station Markers */}
        {mapView === 'stations' && monitoringStations && (
          <div className="absolute inset-0">
            {monitoringStations.slice(0, 6).map((station, index) => (
              <div
                key={station._id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${15 + (index % 3) * 25}%`,
                  top: `${20 + Math.floor(index / 3) * 30}%`,
                }}
              >
                <div className="relative">
                  <div className={`text-2xl ${
                    station.status === 'active' ? '' : 'opacity-50'
                  }`}>
                    {station.type === 'satellite' ? '🛰️' :
                     station.type === 'drone' ? '🚁' :
                     station.type === 'iot_sensor' ? '📡' :
                     '🌡️'}
                  </div>
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {station.name.split(' ')[0]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <span className="font-medium">Legend:</span>
            {mapView === 'risk' && (
              <>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Low Risk</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span>Moderate</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span>High</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                  <span>Extreme</span>
                </div>
              </>
            )}
            {mapView === 'incidents' && (
              <>
                <div className="flex items-center space-x-1">
                  <span>🔥</span>
                  <span>Active Fire</span>
                </div>
              </>
            )}
            {mapView === 'stations' && (
              <>
                <div className="flex items-center space-x-1">
                  <span>🛰️</span>
                  <span>Satellite</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span>🚁</span>
                  <span>Drone</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span>📡</span>
                  <span>IoT Sensor</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span>🌡️</span>
                  <span>Weather Station</span>
                </div>
              </>
            )}
          </div>
          <div className="text-gray-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
}
