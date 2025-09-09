
import React, { useState, useRef } from 'react';

interface FileUploadProps {
    onFilesReady: (locationFile: File, eventFile: File) => void;
    isProcessing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesReady, isProcessing }) => {
    const [locationFile, setLocationFile] = useState<File | null>(null);
    const [eventFile, setEventFile] = useState<File | null>(null);
    const locationInputRef = useRef<HTMLInputElement>(null);
    const eventInputRef = useRef<HTMLInputElement>(null);

    const handleLocationFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setLocationFile(e.target.files[0]);
        }
    };

    const handleEventFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setEventFile(e.target.files[0]);
        }
    };

    const handleSubmit = () => {
        if (locationFile && eventFile) {
            onFilesReady(locationFile, eventFile);
        }
    };

    return (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gray-900 bg-opacity-90 backdrop-blur-sm p-8">
            <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md text-center border border-gray-700">
                <h1 className="text-3xl font-bold text-white mb-2">Game Replay Visualizer</h1>
                <p className="text-gray-400 mb-6">Upload location and event logs to begin.</p>
                
                <div className="space-y-4">
                    <div onClick={() => locationInputRef.current?.click()} className="cursor-pointer bg-gray-700 p-4 rounded-lg border-2 border-dashed border-gray-600 hover:border-blue-500 hover:bg-gray-600 transition-colors">
                        <input type="file" ref={locationInputRef} onChange={handleLocationFileChange} className="hidden" accept=".txt,.ndjson" />
                        <p className="text-white font-semibold">Location Data</p>
                        <p className="text-sm text-gray-400">{locationFile ? locationFile.name : 'Click to select file'}</p>
                    </div>

                    <div onClick={() => eventInputRef.current?.click()} className="cursor-pointer bg-gray-700 p-4 rounded-lg border-2 border-dashed border-gray-600 hover:border-pink-500 hover:bg-gray-600 transition-colors">
                         <input type="file" ref={eventInputRef} onChange={handleEventFileChange} className="hidden" accept=".txt,.ndjson" />
                        <p className="text-white font-semibold">Event Data</p>
                        <p className="text-sm text-gray-400">{eventFile ? eventFile.name : 'Click to select file'}</p>
                    </div>
                </div>

                <button 
                    onClick={handleSubmit} 
                    disabled={!locationFile || !eventFile || isProcessing}
                    className="w-full mt-6 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800"
                >
                    {isProcessing ? 'Processing...' : 'Visualize Replay'}
                </button>
            </div>
        </div>
    );
};
