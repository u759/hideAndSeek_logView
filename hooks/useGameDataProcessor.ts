import { useState, useCallback } from 'react';
import { LocationEntry, EventEntry, GameFrame, TeamState } from '../types';
import { parseLogTimestampToMillis } from '../utils/time';

export const useGameDataProcessor = () => {
    const [gameFrames, setGameFrames] = useState<GameFrame[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);

    const processFiles = useCallback(async (locationFile: File, eventFile: File) => {
        setIsProcessing(true);
        setError(null);
        setGameFrames([]);

        try {
            const locationText = await locationFile.text();
            const eventText = await eventFile.text();

            const locations: LocationEntry[] = locationText.split('\n').filter(Boolean).map(line => JSON.parse(line));
            const events: EventEntry[] = eventText.split('\n').filter(Boolean).map(line => JSON.parse(line));

            const allTimestamps = new Set<number>();
            locations.forEach(loc => {
                const t = parseLogTimestampToMillis(loc.time);
                if (t !== null) allTimestamps.add(t);
            });
            events.forEach(evt => {
                const t = parseLogTimestampToMillis(evt.time);
                if (t !== null) allTimestamps.add(t);
            });

            const sortedTimestamps = Array.from(allTimestamps).sort((a, b) => a - b);
            
            if (sortedTimestamps.length === 0) {
              setError("No valid timestamps found in the files.");
              setIsProcessing(false);
              return;
            }

            const teamNames: string[] = events.find(e => e.type === 'game.created')?.details?.teamNames || [];
            if(teamNames.length === 0){
                setError("Could not determine team names from events file ('game.created' event not found).");
                setIsProcessing(false);
                return;
            }
            
            const lastKnownStates: Record<string, TeamState> = {};
            teamNames.forEach(name => {
                lastKnownStates[name] = {
                    name: name,
                    role: 'hider', // Default role
                    tokens: null, // Default starting tokens
                    lastUpdate: 0,
                };
            });

            const frames: GameFrame[] = [];

            for (const ts of sortedTimestamps) {
                const currentLocations = locations.filter(loc => parseLogTimestampToMillis(loc.time) === ts);
                const currentEvents = events.filter(evt => parseLogTimestampToMillis(evt.time) === ts);

                // Create a new state object for this frame by copying the last known states
                const newFrameTeamsState: Record<string, TeamState> = JSON.parse(JSON.stringify(lastKnownStates));

                // Update states with locations from this timestamp
                currentLocations.forEach(loc => {
                    if (newFrameTeamsState[loc.team]) {
                        newFrameTeamsState[loc.team].role = loc.role;
                        if (loc.latitude !== undefined && loc.longitude !== undefined) {
                            newFrameTeamsState[loc.team].lat = loc.latitude;
                            newFrameTeamsState[loc.team].lng = loc.longitude;
                            const lu = parseLogTimestampToMillis(loc.lastUpdate || loc.time);
                            newFrameTeamsState[loc.team].lastUpdate = lu || 0;
                        }
                    }
                });

                 // Also process events for state changes (e.g., role changes, token updates)
                currentEvents.forEach(event => {
                    if (event.type === 'team.role_changed' && event.details.teamName) {
                        if (newFrameTeamsState[event.details.teamName]) {
                            newFrameTeamsState[event.details.teamName].role = event.details.to;
                        }
                    }
                    if (event.type === 'team.tokens_updated' && event.details.teamName) {
                         if (newFrameTeamsState[event.details.teamName]) {
                            newFrameTeamsState[event.details.teamName].tokens = event.details.tokens;
                        }
                    }
                });
                
                frames.push({
                    timestamp: ts,
                    // Keep timeString as ISO (UTC) but parsing now ensures ts is the correct UTC instant.
                    timeString: new Date(ts).toISOString(),
                    teams: newFrameTeamsState,
                    events: currentEvents,
                });

                // Update last known states for the next frame
                Object.assign(lastKnownStates, newFrameTeamsState);
            }
            
            setGameFrames(frames);
        } catch (e) {
            console.error("Error processing files:", e);
            setError("Failed to parse files. Please ensure they are valid NDJSON format.");
        } finally {
            setIsProcessing(false);
        }
    }, []);

    return { gameFrames, error, isProcessing, processFiles, setError };
};