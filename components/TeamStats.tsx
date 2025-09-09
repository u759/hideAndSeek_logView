import React, { useMemo } from 'react';
import { GameFrame, EventEntry } from '../types';
import { TEAM_STYLES } from '../constants';

interface TeamStatsProps {
  frame: GameFrame | null;
  allEvents: EventEntry[];
}

const StatItem: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
    <div className="flex justify-between text-sm">
        <span className="text-gray-400">{label}</span>
        <span className="font-mono font-bold text-white">{value}</span>
    </div>
);

export const TeamStats: React.FC<TeamStatsProps> = ({ frame, allEvents }) => {
    const teamStats = useMemo(() => {
        if (!frame) return [];
        
        const teamNames = Object.keys(frame.teams).sort();

        return teamNames.map(teamName => {
            const teamState = frame.teams[teamName];
            return {
                name: teamName,
                role: teamState.role,
                tokens: teamState.tokens,
                cluesBought: allEvents.filter(e => e.type === 'clue.purchased' && e.actor === teamName).length,
                cursesBought: allEvents.filter(e => e.type === 'curse.applied' && e.actor === teamName).length,
                cluesReceived: allEvents.filter(e => e.type === 'clue.purchased' && e.details.targetHiderTeamNames?.includes(teamName)).length,
                cursesReceived: allEvents.filter(e => e.type === 'curse.applied' && e.details.targetTeamName === teamName).length,
            }
        });

    }, [frame, allEvents]);

    if (!frame) return null;

    return (
        <div className="bg-gray-800 rounded-lg shadow-inner border border-gray-700 p-4">
            <h2 className="text-lg font-bold text-white mb-4">Team Stats</h2>
            <div className="grid grid-cols-2 gap-4">
                {teamStats.map(stats => {
                    const style = TEAM_STYLES[stats.name] || TEAM_STYLES.Default;
                    return (
                        <div key={stats.name} className={`p-3 rounded-lg bg-gray-700/50 border-l-4 ${style.color.replace('bg','border')}`}>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className={`font-bold text-md ${style.textColor}`}>{stats.name}</h3>
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${stats.role === 'seeker' ? 'bg-blue-500/30 text-blue-300' : 'bg-red-500/30 text-red-300'}`}>
                                    {stats.role}
                                </span>
                            </div>
                            <div className="space-y-1">
                                <StatItem label="Tokens" value={stats.tokens} />
                                <StatItem label="Clues Bought" value={stats.cluesBought} />
                                <StatItem label="Curses Applied" value={stats.cursesBought} />
                                <StatItem label="Clues Received" value={stats.cluesReceived} />
                                <StatItem label="Curses Received" value={stats.cursesReceived} />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}