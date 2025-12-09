import React from 'react';
import { Player, Position } from '../types';
import { DEFAULT_AVATAR } from '../constants';
import { Edit2, Trash2 } from 'lucide-react';

interface PlayerCardProps {
  player: Player;
  onSelect?: () => void;
  onEdit?: (player: Player) => void;
  onDelete?: (playerId: string) => void;
  selected?: boolean;
  compact?: boolean;
}

const getPositionColor = (pos: Position) => {
  switch (pos) {
    case Position.GK: return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    case Position.DEF: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    case Position.MID: return 'text-green-400 bg-green-400/10 border-green-400/20';
    case Position.FWD: return 'text-red-400 bg-red-400/10 border-red-400/20';
    default: return 'text-gray-400';
  }
};

export const PlayerCard: React.FC<PlayerCardProps> = ({ player, onSelect, onEdit, onDelete, selected, compact }) => {
  
  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(player);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm(`Voulez-vous vraiment supprimer définitivement ${player.name} de votre base de données ?`)) {
      onDelete?.(player.id);
    }
  };

  // Carte Compacte (Liste de sélection)
  if (compact) {
    return (
      <div 
        onClick={onSelect}
        className={`relative flex items-center gap-3 p-3 rounded-xl cursor-pointer border-2 transition-all mb-2 pr-20
          ${selected ? 'bg-emerald-900/40 border-emerald-500' : 'bg-gray-800 border-gray-700 hover:bg-gray-750 hover:border-gray-500'}
        `}
      >
        <img src={player.photoUrl || DEFAULT_AVATAR} className="w-14 h-14 rounded-full object-cover bg-gray-900 border-2 border-gray-600 shrink-0" alt="" />
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-1">
            <span className="font-bold text-white text-base truncate">{player.name}</span>
            <span className="font-heading text-2xl font-bold text-emerald-400">{player.rating}</span>
          </div>
          <div className="flex gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
             <span className={`px-1.5 py-0.5 rounded ${getPositionColor(player.position)} border`}>{player.position}</span>
             {player.club && <span className="truncate max-w-[100px]">• {player.club}</span>}
          </div>
        </div>

        {/* Boutons d'action TOUJOURS VISIBLES */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 z-20">
           {onEdit && (
             <button 
                onClick={handleEdit} 
                className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-md transition-transform active:scale-95 border border-blue-400/50" 
                title="Modifier ce joueur"
              >
               <Edit2 size={16} />
             </button>
           )}
           {onDelete && (
             <button 
                onClick={handleDelete} 
                className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg shadow-md transition-transform active:scale-95 border border-red-400/50" 
                title="Supprimer ce joueur"
              >
               <Trash2 size={16} />
             </button>
           )}
        </div>
      </div>
    )
  }

  // Grande Carte (Sur la pelouse / Résumé)
  return (
    <div 
      onClick={onSelect}
      className={`
        relative overflow-visible rounded-2xl p-4 cursor-pointer transition-all duration-200 border-2 shadow-xl mt-4
        ${selected 
          ? 'bg-gradient-to-r from-emerald-900/50 to-gray-900 border-emerald-500' 
          : 'bg-gray-800 border-gray-700 hover:border-gray-500 hover:bg-gray-750'
        }
      `}
    >
      {/* Boutons d'action Toujours visibles */}
      <div className="absolute -top-3 -right-3 flex gap-2 z-30">
           {onEdit && (
             <button onClick={handleEdit} className="p-2 bg-blue-600 text-white hover:bg-blue-500 rounded-full shadow-lg border-2 border-gray-900 transition-transform active:scale-95" title="Modifier">
               <Edit2 size={14} />
             </button>
           )}
           {onDelete && (
             <button onClick={handleDelete} className="p-2 bg-red-600 text-white hover:bg-red-500 rounded-full shadow-lg border-2 border-gray-900 transition-transform active:scale-95" title="Supprimer">
               <Trash2 size={14} />
             </button>
           )}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <img 
            src={player.photoUrl || DEFAULT_AVATAR} 
            alt={player.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-gray-500 shadow-lg"
          />
          <div className={`absolute -bottom-2 -right-1 px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider bg-gray-900 ${getPositionColor(player.position)}`}>
            {player.position}
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-white text-lg leading-tight">{player.name}</h3>
            <span className="font-heading text-3xl font-bold text-white">{player.rating}</span>
          </div>
          <div className="grid grid-cols-3 gap-1 mt-2 text-[10px] text-gray-400 font-mono">
             <div>VIT <span className="text-gray-200 font-bold">{player.stats.pace}</span></div>
             <div>TIR <span className="text-gray-200 font-bold">{player.stats.shooting}</span></div>
             <div>PAS <span className="text-gray-200 font-bold">{player.stats.passing}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};