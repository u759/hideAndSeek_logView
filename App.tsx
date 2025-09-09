import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { FileUpload } from './components/FileUpload';
import { GameMap } from './components/GameMap';
import { TimelineControls } from './components/TimelineControls';
import { EventLog } from './components/EventLog';
import { TeamStats } from './components/TeamStats';
import { useGameDataProcessor } from './hooks/useGameDataProcessor';
import { EventEntry } from './types';

export default function App() {
    const { gameFrames, error, isProcessing, processFiles, setError } = useGameDataProcessor();
    const [showUpload, setShowUpload] = useState(true);

    const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(5);
    
    const [mapEventNotifications, setMapEventNotifications] = useState<Record<string, string>>({});
    const notificationTimeouts = useRef<Record<string, number>>({});
    
    const handleFilesReady = (locationFile: File, eventFile: File) => {
        processFiles(locationFile, eventFile);
    };

    useEffect(() => {
        if (gameFrames.length > 0 && !isProcessing) {
            setShowUpload(false);
            setCurrentFrameIndex(0);
            setIsPlaying(false);
        }
    }, [gameFrames, isProcessing]);

    const handlePlayPause = useCallback(() => {
        if (currentFrameIndex >= gameFrames.length - 1) {
            setCurrentFrameIndex(0);
            setIsPlaying(true);
        } else {
            setIsPlaying(prev => !prev);
        }
    }, [currentFrameIndex, gameFrames.length]);

    const handleSliderChange = useCallback((value: number) => {
        setIsPlaying(false);
        setCurrentFrameIndex(value);
    }, []);

    useEffect(() => {
        if (isPlaying && gameFrames.length > 0) {
            const interval = setInterval(() => {
                setCurrentFrameIndex(prevIndex => {
                    if (prevIndex >= gameFrames.length - 1) {
                        setIsPlaying(false);
                        return prevIndex;
                    }
                    return prevIndex + 1;
                });
            }, 1000 / playbackSpeed);

            return () => clearInterval(interval);
        }
    }, [isPlaying, playbackSpeed, gameFrames.length]);
    
    const getEventMessage = useCallback((event: EventEntry): { team: string, message: string } | null => {
        const { type, actor, details } = event;
        switch (type) {
            case 'team.found':
                return { team: details.hiderTeamName, message: 'Found!' };
            case 'clue.purchased':
                return { team: actor, message: `Purchased ${details.clueTypeName}` };
            case 'curse.applied':
                return { team: details.targetTeamName, message: `Cursed with ${details.curseTitle}` };
            case 'clue.auto_revealed':
                 return { team: details.hiderTeamName, message: `Location Revealed!` };
            default:
                return null;
        }
    }, []);

    useEffect(() => {
        if (!gameFrames || gameFrames.length === 0) return;

        const currentFrame = gameFrames[currentFrameIndex];
        if (currentFrame.events.length > 0) {
            const newNotifications: Record<string, string> = {};
            
            currentFrame.events.forEach(event => {
                const eventInfo = getEventMessage(event);
                if (eventInfo) {
                    newNotifications[eventInfo.team] = eventInfo.message;

                    if (notificationTimeouts.current[eventInfo.team]) {
                        clearTimeout(notificationTimeouts.current[eventInfo.team]);
                    }

                    notificationTimeouts.current[eventInfo.team] = setTimeout(() => {
                        setMapEventNotifications(prev => {
                            const updated = { ...prev };
                            delete updated[eventInfo.team];
                            return updated;
                        });
                    }, 5000 / playbackSpeed);
                }
            });

            if (Object.keys(newNotifications).length > 0) {
                setMapEventNotifications(prev => ({...prev, ...newNotifications}));
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentFrameIndex, gameFrames, getEventMessage]); 


    const currentFrame = gameFrames.length > 0 ? gameFrames[currentFrameIndex] : null;
    
    const allEvents = useMemo(() => {
        if (!currentFrame) return [];
         return gameFrames.slice(0, currentFrameIndex + 1).flatMap(f => f.events);
    }, [currentFrameIndex, gameFrames, currentFrame]);

    return (
        <main className="bg-gray-900 text-white h-full w-full flex flex-col p-4 gap-4 font-sans overflow-hidden">
            {(showUpload || gameFrames.length === 0) && <FileUpload onFilesReady={handleFilesReady} isProcessing={isProcessing} />}
            {error && <div className="absolute inset-0 z-30 flex items-center justify-center bg-gray-900 bg-opacity-80"><div className="bg-red-800 p-4 rounded-lg shadow-lg text-white">{error} <button onClick={() => {setError(null); setShowUpload(true);}} className="ml-4 bg-red-600 px-2 py-1 rounded">Try Again</button></div></div>}
            
            {!showUpload && gameFrames.length > 0 && (
                <>
                    <div className="flex-grow flex gap-4 overflow-hidden">
                        <div className="w-3/4 h-full">
                           <GameMap frame={currentFrame} mapEventNotifications={mapEventNotifications} />
                        </div>
                        <div className="w-1/4 h-full flex flex-col gap-4">
                           <TeamStats frame={currentFrame} allEvents={allEvents} />
                           <div className="flex-grow overflow-hidden">
                             <EventLog events={allEvents} isPlaying={isPlaying} currentFrame={currentFrame} />
                           </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0">
                        <TimelineControls
                             min={0}
                             max={gameFrames.length - 1}
                             value={currentFrameIndex}
                             timeString={currentFrame?.timeString || ''}
                             isPlaying={isPlaying}
                             playbackSpeed={playbackSpeed}
                             onPlayPause={handlePlayPause}
                             onSpeedChange={setPlaybackSpeed}
                             onSliderChange={handleSliderChange}
                        />
                    </div>
                </>
            )}
        </main>
    );
}