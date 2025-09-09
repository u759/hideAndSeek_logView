import React, { useRef, useEffect } from 'react';
import { EventEntry, GameFrame } from '../types';
import { TEAM_STYLES } from '../constants';
import { formatToVancouverTime } from '../utils/time';

interface EventLogProps {
    events: EventEntry[];
    currentFrame: GameFrame | null;
    isPlaying: boolean;
}

const formatTime = (isoString: string) => formatToVancouverTime(isoString);

const EventMessage: React.FC<{ event: EventEntry }> = ({ event }) => {
    const displayActor = event.type === 'clue.response_received' ? event.details.requestingTeamName : event.actor;
    const actorStyle = TEAM_STYLES[displayActor] || TEAM_STYLES.Default;
    const isTeamFoundEvent = event.type === 'team.found';

    const renderEventDetails = () => {
        const { details, type } = event;
        switch(type) {
            case 'game.created':
                return <span>Game created with teams: <span className="font-bold">{details.teamNames.join(', ')}</span>.</span>
            case 'game.started':
                return <span>Game started for Round {details.round}.</span>;
            case 'game.ended':
                return <span className="font-bold text-red-400">Game ended.</span>;
            case 'game.restarted':
                return <span className="font-bold text-yellow-400">Game restarted.</span>;
            case 'game.status_changed':
                return <span>Game status changed from <span className="font-semibold">{details.from}</span> to <span className="font-semibold">{details.to}</span>.</span>;
            case 'game.round_started':
                 return <span className="font-bold text-green-400">Round {details.round} has started.</span>;
            case 'team.found': {
                const hiderTeamName = details.hiderTeamName;
                const hiderStyle = TEAM_STYLES[hiderTeamName] || TEAM_STYLES.Default;
                return (
                    <span>
                        <span className={`font-bold ${hiderStyle.textColor}`}>{hiderTeamName}</span>
                        <span> has been found!</span>
                    </span>
                );
            }
            case 'clue.purchased':
                return <span>purchased a <span className="font-bold">{details.clueTypeName}</span> clue for <span className="font-bold">{details.cost}</span> tokens targeting <span className="font-bold">{details.targetHiderTeamNames.join(', ')}</span>.</span>;
            case 'curse.applied':
                return <span>cursed <span className="font-bold">{details.targetTeamName}</span> with <span className="font-bold text-purple-400">{details.curseTitle}</span>.</span>;
            case 'curse.acknowledged':
                return <span>acknowledged the <span className="font-bold text-purple-400">{details.curseTitle}</span> curse.</span>
            case 'team.role_changed':
                return <span>changed role from {details.from} to <span className="font-bold">{details.to}</span>.</span>;
            case 'clue.response_received':
                 return <span>received a <span className="font-bold">{details.clueTypeName}</span> from <span className="font-bold">{event.actor}</span>.</span>;
            case 'clue.auto_revealed':
                return <span className="text-yellow-400">Selfie clue for <span className="font-bold">{details.hiderTeamName}</span> expired! Location revealed.</span>
            default:
                return <span>{type.replace('.', ' ')}</span>;
        }
    };

    return (
        <div className="py-2 px-3 text-sm text-gray-300 border-b border-gray-700/50">
            <span className="font-mono text-gray-400 mr-2">{formatTime(event.time)}</span>
            {!isTeamFoundEvent && <span className={`font-bold ${actorStyle.textColor}`}>{displayActor} </span>}
            {renderEventDetails()}
        </div>
    );
}

export const EventLog: React.FC<EventLogProps> = ({ events, currentFrame, isPlaying }) => {
    const logEndRef = useRef<HTMLDivElement>(null);
    const prevEventsLength = useRef(events.length);

    useEffect(() => {
        // Automatically scroll down if we're playing, or if the user has manually scrubbed the timeline.
        // We detect a manual scrub by checking if the number of events has changed while not in "playing" state.
        const manualScrub = !isPlaying && prevEventsLength.current !== events.length;

        if (isPlaying || manualScrub) {
            logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Update the ref for the next render.
        prevEventsLength.current = events.length;
    }, [events.length, isPlaying]);

    return (
        <div className="bg-gray-800 rounded-lg shadow-inner h-full flex flex-col border border-gray-700">
            <h2 className="text-lg font-bold text-white p-4 border-b border-gray-700 flex-shrink-0">Event Log</h2>
            <div className="flex-grow overflow-y-auto">
                {events.map((event, index) => (
                   <EventMessage key={`${event.time}-${index}`} event={event} />
                ))}
                <div ref={logEndRef} />
            </div>
        </div>
    );
};
