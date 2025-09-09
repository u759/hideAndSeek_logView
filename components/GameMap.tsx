import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import { GameFrame, TeamState, MapStyleKey } from '../types';
import { TEAM_STYLES, MAP_STYLES } from '../constants';
import { formatToVancouverTime } from '../utils/time';

// Component to adjust map bounds
const MapBoundsUpdater: React.FC<{ frame: GameFrame | null }> = ({ frame }) => {
    const map = useMap();
    const hasSetBounds = useRef(false);

    useEffect(() => {
        if (frame && !hasSetBounds.current) {
            // FIX: Explicitly type `teamStates` to resolve type inference issues in the following methods.
            const teamStates: TeamState[] = Object.values(frame.teams);
            // FIX: Change type from `L.LatLngExpression[]` to `L.LatLngTuple[]` to satisfy `fitBounds` parameter type.
            const locations: L.LatLngTuple[] = teamStates
                .filter(t => t.lat && t.lng)
                .map(t => [t.lat!, t.lng!]);

            if (locations.length > 0) {
                map.fitBounds(locations, { padding: [50, 50] });
                hasSetBounds.current = true;
            }
        }
    }, [frame, map]);

    return null;
}

// Component to ensure Leaflet recalculates size when the map mounts, when `frame` changes,
// and when the window resizes. This fixes cases where the map appears off-screen until a
// manual resize.
const MapResizeHandler: React.FC<{ frame?: GameFrame | null }> = ({ frame }) => {
    const map = useMap();

    useEffect(() => {
        // Invalidate immediately and again after a short delay to handle async layout
        // (e.g. CSS transitions / flexbox settling).
        try {
            map.invalidateSize();
        } catch (e) {
            // ignore — defensive in case map is not ready
        }
        const t = setTimeout(() => {
            try { map.invalidateSize(); } catch (e) { }
        }, 250);

        const onResize = () => {
            try { map.invalidateSize(); } catch (e) { }
        };

        window.addEventListener('resize', onResize);
        return () => {
            clearTimeout(t);
            window.removeEventListener('resize', onResize);
        };
    }, [map, frame]);

    return null;
}

const TeamMarker: React.FC<{ teamState: TeamState, eventMessage?: string }> = ({ teamState, eventMessage }) => {
    const teamStyle = TEAM_STYLES[teamState.name] || TEAM_STYLES.Default;
    const tooltipRef = useRef<L.Tooltip>(null);
    
    const iconMarkup = renderToStaticMarkup(
        <div className="relative flex flex-col items-center cursor-pointer">
             <div className={`text-4xl ${teamStyle.textColor} drop-shadow-lg`} style={{ transform: 'translateY(8px)' }}>{teamState.role === 'seeker' ? '▼' : teamStyle.icon}</div>
            <div className={`-mt-2 px-2 py-0.5 rounded-full text-xs font-bold text-white ${teamStyle.color} shadow-md`}>
                {teamState.name}
            </div>
        </div>
    );

    const customIcon = new L.DivIcon({
        html: iconMarkup,
        className: 'bg-transparent border-none',
        iconSize: [60, 48],
        iconAnchor: [30, 48],
    });

    useEffect(() => {
        const tooltip = tooltipRef.current;
        if (eventMessage && tooltip) {
            tooltip.openTooltip();
        }
    }, [eventMessage]);

    if (!teamState.lat || !teamState.lng) {
        return null;
    }

    return (
        <Marker position={[teamState.lat, teamState.lng]} icon={customIcon}>
             <Popup>
                <div className="text-sm">
                    <p className="font-bold text-lg">{teamState.name}</p>
                    <p>Role: <span className="font-semibold">{teamState.role}</span></p>
                    <p>Last Update: {formatToVancouverTime(teamState.lastUpdate)}</p>
                </div>
            </Popup>
            {eventMessage && (
                 <Tooltip
                    ref={tooltipRef}
                    permanent
                    direction="top"
                    offset={[0, -45]}
                    className="event-tooltip"
                >
                    {eventMessage}
                </Tooltip>
            )}
        </Marker>
    );
};


interface GameMapProps {
    frame: GameFrame | null;
    mapEventNotifications: Record<string, string>;
}

export const GameMap: React.FC<GameMapProps> = ({ frame, mapEventNotifications }) => {
    const [mapStyle, setMapStyle] = useState<MapStyleKey>('streets');
    
    const teamStates = useMemo(() => {
        return frame ? Object.values(frame.teams) : [];
    }, [frame]);
    
    const centerLat = teamStates.find(t => t.lat)?.lat || 49.26;
    const centerLng = teamStates.find(t => t.lng)?.lng || -123.25;

    const center: L.LatLngExpression = [centerLat, centerLng]; 

    const currentMapStyle = MAP_STYLES[mapStyle];

    return (
        <div className="h-full w-full bg-gray-900 rounded-lg overflow-hidden shadow-2xl border border-gray-700 relative">
            {/* Map Style Selector */}
            <div className="absolute top-4 right-4 z-[1000] bg-black/80 backdrop-blur-sm rounded-lg p-2 shadow-lg">
                <div className="flex gap-1">
                    {Object.entries(MAP_STYLES).map(([key, style]) => (
                        <button
                            key={key}
                            onClick={() => setMapStyle(key as MapStyleKey)}
                            className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                                mapStyle === key
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                            title={style.name}
                        >
                            {style.name}
                        </button>
                    ))}
                </div>
            </div>
            
           <MapContainer className="h-full w-full" center={center} zoom={15} scrollWheelZoom={true}>
                <TileLayer
                    attribution={currentMapStyle.attribution}
                    url={currentMapStyle.url}
                />
                <MapBoundsUpdater frame={frame} />
                <MapResizeHandler frame={frame} />
                 {teamStates.map(teamState => (
                    <TeamMarker 
                        key={teamState.name} 
                        teamState={teamState} 
                        eventMessage={mapEventNotifications[teamState.name]}
                    />
                ))}
            </MapContainer>
        </div>
    );
};