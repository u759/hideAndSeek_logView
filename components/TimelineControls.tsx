
import React from 'react';
import { PLAYBACK_SPEEDS } from '../constants';
import { formatToVancouverTime } from '../utils/time';

interface TimelineControlsProps {
    min: number;
    max: number;
    value: number;
    timeString: string;
    isPlaying: boolean;
    playbackSpeed: number;
    onPlayPause: () => void;
    onSpeedChange: (speed: number) => void;
    onSliderChange: (value: number) => void;
}

export const TimelineControls: React.FC<TimelineControlsProps> = ({
    min, max, value, timeString, isPlaying, playbackSpeed, onPlayPause, onSpeedChange, onSliderChange
}) => {

    const formatTime = (isoString: string) => formatToVancouverTime(isoString);

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-inner border border-gray-700">
            <div className="flex items-center space-x-4">
                <button onClick={onPlayPause} className="p-2 bg-indigo-600 hover:bg-indigo-700 rounded-full text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {isPlaying ? (
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" /></svg>
                    ) : (
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /></svg>
                    )}
                </button>
                <div className="flex-grow flex items-center space-x-3">
                     <span className="font-mono text-white text-sm w-20 text-center bg-gray-900 px-2 py-1 rounded">{formatTime(timeString)}</span>
                     <input 
                        type="range"
                        min={min}
                        max={max}
                        value={value}
                        onChange={(e) => onSliderChange(Number(e.target.value))}
                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                     />
                </div>
                 <div className="flex items-center space-x-1 bg-gray-700 rounded-full p-1">
                    {PLAYBACK_SPEEDS.map(speed => (
                        <button 
                            key={speed} 
                            onClick={() => onSpeedChange(speed)}
                            className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${playbackSpeed === speed ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
                        >
                            {speed}x
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
