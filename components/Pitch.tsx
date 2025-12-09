import React from 'react';
import { Team, Player, Coordinate, Coach, Ball } from '../types';
import { FORMATIONS, DEFAULT_AVATAR } from '../constants';

interface PitchProps {
  pitchUrl: string;
  team: Team;
  onPlayerClick?: (player: Player) => void;
  onEmptySlotClick?: (index: number) => void;
  onCoachClick?: (coach: Coach) => void;
  ball?: Ball;
  showBall?: boolean;
}

const AvatarMarker: React.FC<{
  player: Player | null;
  coord: Coordinate;
  color: string;
  onClick?: () => void;
}> = ({ player, coord, color, onClick }) => {
  // Use percentages directly
  const bottom = `${coord.y}%`;
  const left = `${coord.x}%`;

  return (
    <div
      onClick={onClick}
      className="absolute flex flex-col items-center justify-center cursor-pointer transition-transform hover:scale-110 z-20 group"
      style={{ 
        bottom: bottom, 
        left: left,
        transform: 'translate(-50%, 50%)' // Center the point
      }}
    >
      {/* Circle Container - MUCH LARGER as requested */}
      <div 
        className="w-20 h-20 md:w-28 md:h-28 rounded-full border-4 md:border-[5px] shadow-[0_8px_16px_rgba(0,0,0,0.6)] bg-gray-900 bg-cover bg-center overflow-hidden relative transition-all duration-300"
        style={{ 
          borderColor: player ? color : '#4b5563',
          backgroundImage: player?.photoUrl ? `url(${player.photoUrl})` : undefined
        }}
      >
        {!player && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800/80 hover:bg-gray-700/80">
            <span className="text-white/40 text-4xl font-bold font-heading">+</span>
          </div>
        )}
        {player && !player.photoUrl && (
          <img src={DEFAULT_AVATAR} alt="Default" className="w-full h-full object-cover opacity-90" />
        )}
      </div>
      
      {player && (
        <div className="absolute -bottom-2 bg-black/90 text-white text-xs md:text-sm font-bold px-3 py-1 rounded-full whitespace-nowrap overflow-hidden max-w-[140px] text-center border border-white/20 shadow-xl z-30 font-heading tracking-wide">
          {player.name}
        </div>
      )}
    </div>
  );
};

const CoachMarker: React.FC<{
  coach: Coach;
  onClick?: () => void;
}> = ({ coach, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="absolute top-6 left-6 flex flex-col items-center cursor-pointer z-30 transition-transform hover:scale-105 group"
    >
      <div className="w-24 h-24 rounded-full border-4 border-yellow-500 bg-gray-900 overflow-hidden shadow-2xl mb-1 relative">
         {/* Highlight ring */}
         <div className="absolute inset-0 border-2 border-white/20 rounded-full z-10"></div>
         <img src={coach.photoUrl || DEFAULT_AVATAR} alt={coach.name} className="w-full h-full object-cover" />
      </div>
      <div className="bg-yellow-600 text-white text-[10px] uppercase font-bold px-3 py-0.5 rounded shadow tracking-wider border border-yellow-400">
        Entraîneur
      </div>
      <div className="text-white text-sm font-bold bg-black/80 px-3 py-1 rounded mt-1 max-w-[120px] truncate border border-white/10 font-heading tracking-wide">
        {coach.name}
      </div>
    </div>
  );
};

const TeamShield: React.FC<{
  url?: string;
}> = ({ url }) => {
  if (!url) return null;
  return (
    <div className="absolute top-4 right-4 w-32 h-32 md:w-40 md:h-40 z-10 flex items-center justify-center drop-shadow-2xl filter pointer-events-none">
      {/* Shield Container */}
      <div className="relative w-full h-full animate-in fade-in zoom-in duration-700">
         {/* Optional Shield Background shape if transparent logo, but usually logo is enough */}
         <img 
           src={url} 
           alt="Logo" 
           className="w-full h-full object-contain"
           style={{ 
             filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.8))'
           }} 
         />
      </div>
    </div>
  );
};

export const Pitch: React.FC<PitchProps> = ({ 
  pitchUrl, 
  team, 
  onPlayerClick, 
  onEmptySlotClick,
  onCoachClick,
  ball,
  showBall 
}) => {
  const formation = FORMATIONS[team.formation] || FORMATIONS['4-4-2 Classique'];

  return (
    <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-[8px] border-gray-900 bg-black select-none">
      {/* Background Pitch Image */}
      <img src={pitchUrl} alt="Pitch" className="absolute inset-0 w-full h-full object-cover opacity-100" />
      
      {/* Overlay Gradient for depth & atmosphere */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none"></div>

      {/* Ball (Center) - Only if showBall is true */}
      {showBall && ball && (
        <div className="absolute top-[49%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 z-50 animate-bounce drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)]">
          <img src={ball.imageUrl} alt={ball.name} className="w-full h-full object-contain" />
        </div>
      )}

      {/* PLAYERS */}
      <div className="absolute inset-0 z-10">
        {team.players.map((player, idx) => (
          <AvatarMarker
            key={`p-${idx}`}
            player={player}
            coord={formation.positions[idx] || { x: 50, y: 50 }}
            color={team.primaryColor}
            onClick={() => player ? onPlayerClick?.(player) : onEmptySlotClick?.(idx)}
          />
        ))}
        
        {/* COACH (Top Left) */}
        {team.coach && (
          <CoachMarker coach={team.coach} onClick={() => onCoachClick?.(team.coach!)} />
        )}
        
        {/* TEAM LOGO (Top Right - Shield) */}
        <TeamShield url={team.logoUrl} />
      </div>
    </div>
  );
};