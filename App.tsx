import React, { useState, useEffect } from 'react';
import { 
  Users, PlayCircle, Plus, Save, RotateCcw, BrainCircuit, 
  Download, Upload, Edit3, LogOut, Search, User, Trophy, Shield, ImageIcon, UserPlus, Wand2, Trash2, Edit2
} from 'lucide-react';
import { Pitch } from './components/Pitch';
import { PlayerCard } from './components/PlayerCard';
import { Modal } from './components/Modal';
import { Team, Player, Position, Coach, MatchResult, UserProfile, Ball, FormationEvaluation } from './types';
import { FORMATIONS, DEFAULT_BANNER, DEFAULT_AVATAR, APP_LOGO, PITCHES, DEFAULT_BALLS } from './constants';
import * as geminiService from './services/geminiService';

// --- STATE ---
type View = 'HOME' | 'BUILDER' | 'MATCH_SETUP' | 'SIMULATION';

const App = () => {
  // Global Persisted State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    username: 'Manager',
    avatarUrl: DEFAULT_AVATAR,
    bannerUrl: DEFAULT_BANNER
  });
  const [teams, setTeams] = useState<Team[]>([]);
  const [playersPool, setPlayersPool] = useState<Player[]>([]);
  const [coachesPool, setCoachesPool] = useState<Coach[]>([]);
  const [balls, setBalls] = useState<Ball[]>(DEFAULT_BALLS);
  
  // Navigation & Workflow
  const [view, setView] = useState<View>('HOME');
  const [isEditBannerMode, setIsEditBannerMode] = useState(false);
  
  // Builder State
  const [currentTeam, setCurrentTeam] = useState<Team | null>(null);
  const [activeSlot, setActiveSlot] = useState<number | null>(null); // 0-10 index
  const [selectedPitch, setSelectedPitch] = useState<string>(PITCHES[0]);
  const [builderEvaluation, setBuilderEvaluation] = useState<FormationEvaluation | null>(null);
  
  // Match State
  const [matchHomeId, setMatchHomeId] = useState<string>('');
  const [matchAwayId, setMatchAwayId] = useState<string>('');
  const [selectedBall, setSelectedBall] = useState<Ball>(balls[0]);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  
  // Modals
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [showCoachModal, setShowCoachModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState<{type: 'player'|'coach', data: any} | null>(null);
  
  // Edit Player State
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false); // Flag to know if we are creating vs editing

  // Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [inputName, setInputName] = useState('');
  const [manualImageUrl, setManualImageUrl] = useState('');

  // --- INIT ---
  useEffect(() => {
    const loadedTeams = localStorage.getItem('nani99_teams');
    if (loadedTeams) setTeams(JSON.parse(loadedTeams));
    
    const loadedPlayers = localStorage.getItem('nani99_players');
    if (loadedPlayers) setPlayersPool(JSON.parse(loadedPlayers));

    const loadedCoaches = localStorage.getItem('nani99_coaches');
    if (loadedCoaches) setCoachesPool(JSON.parse(loadedCoaches));

    const loadedProfile = localStorage.getItem('nani99_profile');
    if (loadedProfile) setUserProfile(JSON.parse(loadedProfile));

    const loadedBalls = localStorage.getItem('nani99_balls');
    if (loadedBalls) setBalls(JSON.parse(loadedBalls));
  }, []);

  useEffect(() => {
    localStorage.setItem('nani99_teams', JSON.stringify(teams));
    localStorage.setItem('nani99_players', JSON.stringify(playersPool));
    localStorage.setItem('nani99_coaches', JSON.stringify(coachesPool));
    localStorage.setItem('nani99_profile', JSON.stringify(userProfile));
    localStorage.setItem('nani99_balls', JSON.stringify(balls));
  }, [teams, playersPool, coachesPool, userProfile, balls]);

  // --- ACTIONS ---

  const handleStartBuilder = (teamId?: string) => {
    if (teamId) {
      const t = teams.find(x => x.id === teamId);
      if (t) setCurrentTeam({ ...t }); // Clone to avoid direct mutation
    } else {
      setCurrentTeam({
        id: crypto.randomUUID(),
        name: 'Nouvelle Équipe',
        formation: '4-4-2 Classique',
        primaryColor: '#10b981',
        secondaryColor: '#ffffff',
        players: Array(11).fill(null),
      });
    }
    setBuilderEvaluation(null);
    setView('BUILDER');
  };

  const handleSaveTeam = () => {
    if (!currentTeam) return;
    const existingIdx = teams.findIndex(t => t.id === currentTeam.id);
    if (existingIdx >= 0) {
      const newTeams = [...teams];
      newTeams[existingIdx] = currentTeam;
      setTeams(newTeams);
    } else {
      setTeams([...teams, currentTeam]);
    }
    alert('Équipe sauvegardée !');
  };

  const handleGenerateCoach = async () => {
    setIsLoading(true);
    let newCoach = await geminiService.generateCoachProfile(inputName || 'Random Coach');
    if (newCoach) {
      if (manualImageUrl) {
        newCoach = { ...newCoach, photoUrl: manualImageUrl };
      }
      setCoachesPool([newCoach, ...coachesPool]);
      if (currentTeam) {
        setCurrentTeam({ ...currentTeam, coach: newCoach });
      }
      setShowCoachModal(false);
      setInputName('');
      setManualImageUrl('');
    }
    setIsLoading(false);
  };

  // --- PLAYER MANAGEMENT (CREATE / EDIT / DELETE) ---

  const handleDeletePlayer = (playerId: string) => {
    // Confirmation is handled in PlayerCard or here
    // 1. Remove from Pool
    const newPool = playersPool.filter(p => p.id !== playerId);
    setPlayersPool(newPool);
    
    // 2. Remove from current team if present
    if (currentTeam) {
      const updatedPlayers = currentTeam.players.map(p => (p && p.id === playerId) ? null : p);
      setCurrentTeam({ ...currentTeam, players: updatedPlayers });
    }

    // 3. Close details modal if open
    if (showDetailsModal?.data?.id === playerId) {
        setShowDetailsModal(null);
    }
  };

  const handleStartCreateManual = () => {
    setIsCreatingNew(true);
    setEditingPlayer({
      id: crypto.randomUUID(),
      name: '',
      position: activeSlot === 0 ? Position.GK : Position.MID,
      rating: 75,
      nationality: '',
      club: '',
      stats: { pace: 70, shooting: 70, passing: 70, dribbling: 70, defending: 70, physical: 70 },
      photoUrl: ''
    });
  };

  const handleAutoFillPlayer = async () => {
    if (!editingPlayer || !editingPlayer.name) {
      alert("Veuillez d'abord entrer un nom pour le joueur.");
      return;
    }
    setIsLoading(true);
    // Use the current position in the form as a hint
    const generated = await geminiService.generatePlayerProfile(editingPlayer.name, editingPlayer.position);
    
    if (generated) {
      setEditingPlayer(prev => {
        if (!prev) return null;
        return {
          ...prev, // Keep current ID
          ...generated, // Overwrite stats/info from AI
          id: prev.id, // Ensure ID persists
          // IMPORTANT: Keep manual photo if exists, otherwise use AI/DB photo
          photoUrl: (prev.photoUrl && prev.photoUrl.trim() !== '') ? prev.photoUrl : generated.photoUrl 
        };
      });
    }
    setIsLoading(false);
  };

  const handleEditPlayerStart = (player: Player) => {
    setIsCreatingNew(false);
    setEditingPlayer({ ...player }); // Clone for editing
    // Close selection modal if open to focus on editing
    if (showPlayerModal) {
      // Keep showPlayerModal open is tricky, better to overlay or close it. 
      // Let's keep editing modal on top.
    }
  };

  const handleSaveEditedPlayer = () => {
    if (!editingPlayer) return;

    if (isCreatingNew) {
      // Add new to pool
      setPlayersPool([editingPlayer, ...playersPool]);
      // If we were selecting a slot, assign it immediately
      if (activeSlot !== null && currentTeam) {
        const isGKSlot = activeSlot === 0;
        const isGKPlayer = editingPlayer.position === Position.GK;
        
        // Only assign if position type matches roughly (GK vs Field)
        if (isGKSlot === isGKPlayer) {
             const newPlayers = [...currentTeam.players];
             newPlayers[activeSlot] = editingPlayer;
             setCurrentTeam({ ...currentTeam, players: newPlayers });
             setActiveSlot(null);
             setShowPlayerModal(false); // Close selection modal
        }
      }
    } else {
      // Update existing in pool
      setPlayersPool(prev => prev.map(p => p.id === editingPlayer.id ? editingPlayer : p));
      
      // Update in current team if present
      if (currentTeam) {
        const updatedPlayers = currentTeam.players.map(p => (p && p.id === editingPlayer.id) ? editingPlayer : p);
        setCurrentTeam({ ...currentTeam, players: updatedPlayers });
      }
      
      // Update details modal if open
      if (showDetailsModal?.data?.id === editingPlayer.id) {
        setShowDetailsModal({type: 'player', data: editingPlayer});
      }
    }

    setEditingPlayer(null);
  };

  const handleEvaluateTeam = async () => {
    if (!currentTeam) return;
    setIsLoading(true);
    const res = await geminiService.evaluateFormation(currentTeam);
    setBuilderEvaluation(res);
    setIsLoading(false);
  };

  const handleStartMatchSetup = () => {
    if (currentTeam) setMatchHomeId(currentTeam.id);
    setView('MATCH_SETUP');
  };

  const handleSimulate = async () => {
    const home = teams.find(t => t.id === matchHomeId);
    const away = teams.find(t => t.id === matchAwayId);
    if (!home || !away) return;
    
    setIsLoading(true);
    const res = await geminiService.simulateMatch(home, away);
    setMatchResult(res);
    setIsLoading(false);
    setView('SIMULATION');
  };

  const exportData = () => {
    const data = { userProfile, teams, playersPool, coachesPool, balls };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nani99_backup.json';
    a.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (data.teams) setTeams(data.teams);
          if (data.playersPool) setPlayersPool(data.playersPool);
          if (data.coachesPool) setCoachesPool(data.coachesPool);
          if (data.balls) setBalls(data.balls);
          if (data.userProfile) setUserProfile(data.userProfile);
          alert('Import réussi !');
        } catch(err) {
          alert('Fichier invalide');
        }
      };
      reader.readAsText(file);
    }
  };

  // --- FILTERED PLAYERS LOGIC ---
  const getFilteredPlayers = () => {
    if (activeSlot === null) return [];
    const isGK = activeSlot === 0;
    // Strictly separate GK vs Field
    return playersPool.filter(p => isGK ? p.position === Position.GK : p.position !== Position.GK);
  };
  
  // Group field players for better UX
  const getGroupedPlayers = () => {
    const list = getFilteredPlayers();
    if (activeSlot === 0) return { "Gardiens de But": list };
    
    // Group Field players
    return {
      "Attaquants": list.filter(p => p.position === Position.FWD),
      "Milieux": list.filter(p => p.position === Position.MID),
      "Défenseurs": list.filter(p => p.position === Position.DEF)
    };
  };

  // --- RENDER HELPERS ---

  const renderBanner = () => (
    <div className="relative w-full min-h-[350px] bg-gray-900 border-b-4 border-emerald-900 shadow-2xl flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gray-950">
          <img src={userProfile.bannerUrl} className="w-full h-full object-cover opacity-60" alt="Banner Blur" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-black/60"></div>
      </div>
      
      <img src={userProfile.bannerUrl} className="absolute inset-0 w-full h-full object-cover md:object-contain z-0 opacity-100 mix-blend-overlay md:mix-blend-normal" alt="Banner Main" />

      <button onClick={() => setIsEditBannerMode(!isEditBannerMode)} className="absolute top-6 right-6 p-3 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors backdrop-blur-sm z-50 border border-white/10">
        <Edit3 size={20} />
      </button>

      {isEditBannerMode && (
         <div className="absolute top-20 right-6 bg-gray-900/95 p-6 rounded-xl border border-gray-700 shadow-2xl w-80 z-50 backdrop-blur-md">
           <h4 className="text-white font-heading text-lg mb-4 border-b border-gray-700 pb-2">Personnalisation</h4>
           <label className="text-xs text-gray-400 mb-1 block uppercase font-bold">URL Bannière</label>
           <input className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm mb-4 text-white focus:border-emerald-500 outline-none" value={userProfile.bannerUrl} onChange={e => setUserProfile({...userProfile, bannerUrl: e.target.value})} placeholder="https://..." />
           <label className="text-xs text-gray-400 mb-1 block uppercase font-bold">URL Avatar</label>
           <input className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none" value={userProfile.avatarUrl} onChange={e => setUserProfile({...userProfile, avatarUrl: e.target.value})} placeholder="https://..." />
         </div>
      )}

      <div className="absolute bottom-6 right-8 flex items-end gap-5 z-20">
        <div className="flex flex-col items-end mb-2">
           <h2 className="text-5xl font-heading font-bold text-white shadow-black drop-shadow-lg tracking-wide">{userProfile.username}</h2>
           <div className="flex gap-4 mt-2">
             <label className="cursor-pointer text-gray-300 hover:text-white transition-colors bg-black/60 backdrop-blur px-4 py-1.5 rounded-full flex items-center gap-2 text-sm border border-white/10" title="Import JSON">
               <Upload size={16} /> Import
               <input type="file" className="hidden" onChange={importData} accept=".json"/>
             </label>
             <button onClick={exportData} className="text-gray-300 hover:text-white transition-colors bg-black/60 backdrop-blur px-4 py-1.5 rounded-full flex items-center gap-2 text-sm border border-white/10" title="Export JSON"><Download size={16}/> Export</button>
             <button className="text-gray-300 hover:text-red-400 transition-colors bg-black/60 backdrop-blur px-4 py-1.5 rounded-full flex items-center gap-2 text-sm border border-white/10" title="Logout"><LogOut size={16}/> Quit</button>
           </div>
        </div>
        <div className="w-40 h-40 rounded-full border-4 border-white/20 shadow-2xl overflow-hidden bg-gray-700 relative group">
          <img src={userProfile.avatarUrl} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="Avatar" />
        </div>
      </div>
      
      <div className="absolute top-8 left-8 flex items-center gap-6 z-20">
        <img src={APP_LOGO} className="w-32 h-32 object-contain drop-shadow-2xl hover:scale-105 transition-transform" alt="Logo" />
        <div className="flex flex-col">
          <h1 className="text-8xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-200 to-white drop-shadow-lg leading-none">NANI99</h1>
          <span className="text-emerald-300/90 font-heading text-2xl tracking-[0.3em] ml-2">ULTIMATE TACTICAL BOARD</span>
        </div>
      </div>
    </div>
  );

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center py-12 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-6xl w-full px-6">
        <button onClick={() => handleStartBuilder()} className="group relative h-[400px] bg-gray-800 rounded-[2rem] border border-gray-700 overflow-hidden hover:border-emerald-500 transition-all shadow-2xl hover:shadow-emerald-900/50">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=1000&auto=format&fit=crop')] bg-cover opacity-30 group-hover:opacity-40 transition-opacity transform group-hover:scale-105 duration-700"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent"></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 z-10">
            <Shield className="w-24 h-24 text-emerald-500 mb-8 group-hover:scale-110 transition-transform drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
            <h3 className="text-5xl font-heading text-white tracking-wide mb-2">Créer une Formation</h3>
            <p className="text-gray-400 text-center max-w-sm font-light text-lg">Composez votre équipe de rêve, analysez votre tactique et placez vos joueurs sur la pelouse.</p>
          </div>
        </button>

        <button onClick={() => {if (teams.length < 2) {alert("Créez au moins 2 équipes pour faire un match !"); handleStartBuilder();} else {handleStartMatchSetup();}}} className="group relative h-[400px] bg-gray-800 rounded-[2rem] border border-gray-700 overflow-hidden hover:border-indigo-500 transition-all shadow-2xl hover:shadow-indigo-900/50">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522770179533-24471fcdba45?q=80&w=1000&auto=format&fit=crop')] bg-cover opacity-30 group-hover:opacity-40 transition-opacity transform group-hover:scale-105 duration-700"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent"></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 z-10">
            <Trophy className="w-24 h-24 text-indigo-500 mb-8 group-hover:scale-110 transition-transform drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            <h3 className="text-5xl font-heading text-white tracking-wide mb-2">Créer un Match</h3>
            <p className="text-gray-400 text-center max-w-sm font-light text-lg">Confrontez deux formations sur deux pelouses et simulez le résultat avec l'IA.</p>
          </div>
        </button>
      </div>
      
      {/* BOUTON BASE DE DONNÉES */}
      <div className="mt-8">
        <button onClick={() => { setActiveSlot(null); setShowPlayerModal(true); }} className="bg-gray-800 border border-gray-600 hover:border-white text-gray-300 hover:text-white px-6 py-3 rounded-xl flex items-center gap-3 transition-all">
          <Users size={20} /> GÉRER MA BASE DE DONNÉES JOUEURS
        </button>
      </div>

      <div className="mt-20 w-full max-w-6xl px-6">
        <h3 className="text-3xl font-heading text-gray-500 mb-8 border-b border-gray-800 pb-4">Vos Équipes Enregistrées</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {teams.map(t => (
            <div key={t.id} onClick={() => handleStartBuilder(t.id)} className="bg-gray-800 p-5 rounded-2xl border border-gray-700 cursor-pointer hover:bg-gray-750 hover:border-gray-500 transition-all group relative overflow-hidden">
               {t.logoUrl && <img src={t.logoUrl} className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:opacity-20 transition-opacity rotate-12" />}
              <div className="flex justify-between items-start mb-3 relative z-10">
                 <div className="font-bold text-white text-lg truncate group-hover:text-emerald-400 transition-colors w-full">{t.name}</div>
              </div>
              <div className="text-sm text-gray-400 font-mono relative z-10">{t.formation}</div>
              <div className="text-xs text-gray-500 mt-2 flex items-center gap-2 relative z-10">
                <User size={12}/> {t.coach?.name || 'Sans Coach'}
              </div>
            </div>
          ))}
          <button onClick={() => handleStartBuilder()} className="flex flex-col items-center justify-center bg-gray-900/50 p-4 rounded-2xl border-2 border-dashed border-gray-700 text-gray-500 hover:text-white hover:border-emerald-500 hover:bg-emerald-900/10 transition-all h-32">
            <Plus size={32} className="mb-2"/>
            <span className="text-sm font-bold uppercase tracking-wider">Nouvelle Équipe</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderBuilder = () => {
    if (!currentTeam) return null;
    return (
      <div className="max-w-[1800px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 shadow-xl">
             <div className="mb-6">
               <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2 block">Nom de l'Équipe</label>
               <input className="w-full bg-transparent border-b-2 border-gray-600 text-3xl font-heading font-bold py-2 focus:border-emerald-500 outline-none text-white transition-colors placeholder-gray-700" value={currentTeam.name} onChange={e => setCurrentTeam({...currentTeam, name: e.target.value})} placeholder="Nom du Club" />
             </div>
             <div className="grid grid-cols-1 gap-6 mb-8">
               <div>
                  <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2 block">Tactique</label>
                  <select className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-sm text-white focus:border-emerald-500 outline-none" value={currentTeam.formation} onChange={e => setCurrentTeam({...currentTeam, formation: e.target.value, players: Array(11).fill(null)})}>
                    {Object.keys(FORMATIONS).map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
               </div>
               <div>
                  <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2 block">Couleur Maillot</label>
                  <div className="flex items-center gap-3 bg-gray-900 p-2 rounded-lg border border-gray-600">
                    <input type="color" className="bg-transparent w-8 h-8 rounded cursor-pointer border-none" value={currentTeam.primaryColor} onChange={e => setCurrentTeam({...currentTeam, primaryColor: e.target.value})} />
                    <span className="text-xs text-gray-300 font-mono">{currentTeam.primaryColor}</span>
                  </div>
               </div>
             </div>
             <div className="mb-8">
               <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-3 block">Pelouse</label>
               <div className="grid grid-cols-3 gap-3">
                 {PITCHES.map((p, i) => (
                   <div key={i} className={`relative rounded-lg overflow-hidden cursor-pointer transition-all ${selectedPitch === p ? 'ring-2 ring-emerald-500 shadow-lg scale-105' : 'opacity-60 hover:opacity-100'}`} onClick={() => setSelectedPitch(p)}>
                      <img src={p} className="w-full aspect-[2/3] object-cover" />
                      {selectedPitch === p && <div className="absolute inset-0 bg-emerald-500/20"></div>}
                   </div>
                 ))}
               </div>
             </div>
             <div className="mb-8">
                <label className="text-xs text-gray-400 uppercase font-bold flex justify-between items-center mb-3">
                  Entraîneur
                  <button onClick={() => setShowCoachModal(true)} className="text-emerald-500 hover:text-emerald-400 bg-emerald-900/20 p-1.5 rounded-lg transition-colors hover:bg-emerald-900/40"><Plus size={16}/></button>
                </label>
                {currentTeam.coach ? (
                  <div className="flex items-center gap-4 bg-gradient-to-r from-gray-900 to-gray-800 p-3 rounded-xl border border-gray-600 cursor-pointer hover:border-emerald-500 transition-all shadow-lg group" onClick={() => setShowDetailsModal({type: 'coach', data: currentTeam.coach})}>
                    <img src={currentTeam.coach.photoUrl || DEFAULT_AVATAR} className="w-16 h-16 rounded-full object-cover border-2 border-yellow-500 shadow-md group-hover:scale-105 transition-transform" />
                    <div className="overflow-hidden">
                      <div className="font-bold text-lg text-white truncate">{currentTeam.coach.name}</div>
                      <div className="text-xs text-yellow-500 font-bold uppercase tracking-widest truncate">{currentTeam.coach.tacticalStyle}</div>
                    </div>
                  </div>
                ) : (
                  <div onClick={() => setShowCoachModal(true)} className="p-8 text-center border-2 border-dashed border-gray-700 rounded-xl text-gray-500 text-sm cursor-pointer hover:text-emerald-400 hover:border-emerald-500 hover:bg-emerald-900/10 transition-all">+ Ajouter un Coach</div>
                )}
             </div>
             <div className="mb-4">
                <label className="text-xs text-gray-400 uppercase font-bold mb-2 block">Logo URL (Blason)</label>
                <div className="flex gap-2">
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg p-2 text-xs text-gray-300 focus:border-emerald-500 outline-none" placeholder="https://..." value={currentTeam.logoUrl || ''} onChange={e => setCurrentTeam({...currentTeam, logoUrl: e.target.value})} />
                    {currentTeam.logoUrl && (<div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center p-1 border border-gray-600"><img src={currentTeam.logoUrl} className="w-full h-full object-contain" /></div>)}
                </div>
             </div>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={handleSaveTeam} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 shadow-lg hover:shadow-emerald-900/50 transition-all transform hover:scale-[1.02]"><Save size={20}/> SAUVEGARDER L'ÉQUIPE</button>
            <button onClick={() => setView('HOME')} className="bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white font-bold py-3 rounded-xl transition-all border border-gray-700">Retour Accueil</button>
          </div>
        </div>
        <div className="lg:col-span-6 flex flex-col items-center">
           <div className="w-full max-w-[800px] mx-auto transform hover:scale-[1.01] transition-transform duration-500">
               <Pitch pitchUrl={selectedPitch} team={currentTeam} onEmptySlotClick={(idx) => { setActiveSlot(idx); setShowPlayerModal(true); }} onPlayerClick={(p) => setShowDetailsModal({type: 'player', data: p})} onCoachClick={(c) => setShowDetailsModal({type: 'coach', data: c})} />
           </div>
           <div className="mt-8 flex gap-4 w-full justify-center">
              <button onClick={handleEvaluateTeam} disabled={isLoading} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg shadow-indigo-900/50 disabled:opacity-50 transition-all hover:scale-105 border border-indigo-400/30">
                {isLoading ? <RotateCcw className="animate-spin"/> : <BrainCircuit />} ANALYSER LA FORMATION
              </button>
              <button onClick={handleStartMatchSetup} className="bg-gray-800 hover:bg-white hover:text-black border border-gray-600 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all hover:scale-105">
                <Users /> CRÉER ADVERSAIRE
              </button>
           </div>
        </div>
        <div className="lg:col-span-3 space-y-4">
           {builderEvaluation ? (
             <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 shadow-xl animate-in fade-in slide-in-from-right-4">
                <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                  <h3 className="font-heading text-2xl text-white">Rapport IA</h3>
                  <div className={`text-5xl font-bold font-heading ${builderEvaluation.rating >= 7 ? 'text-emerald-400' : builderEvaluation.rating >= 5 ? 'text-yellow-400' : 'text-red-400'}`}>{builderEvaluation.rating}/10</div>
                </div>
                <div className="space-y-6 text-sm">
                   <div>
                     <span className="text-emerald-400 font-bold text-xs uppercase tracking-wider block mb-2">Points Forts</span>
                     <ul className="space-y-2">
                       {builderEvaluation.strengths.map((s,i) => <li key={i} className="flex gap-2 text-gray-300"><span className="text-emerald-500">•</span>{s}</li>)}
                     </ul>
                   </div>
                   <div>
                     <span className="text-red-400 font-bold text-xs uppercase tracking-wider block mb-2">Points Faibles</span>
                     <ul className="space-y-2">
                       {builderEvaluation.weaknesses.map((w,i) => <li key={i} className="flex gap-2 text-gray-300"><span className="text-red-500">•</span>{w}</li>)}
                     </ul>
                   </div>
                   <div className="bg-indigo-900/20 p-5 rounded-xl text-gray-200 italic text-sm border-l-4 border-indigo-500 leading-relaxed">"{builderEvaluation.suggestions}"</div>
                </div>
             </div>
           ) : (
             <div className="bg-gray-800 rounded-2xl p-10 border border-gray-700 flex flex-col items-center text-center text-gray-500 h-full justify-center opacity-70">
                <BrainCircuit size={64} className="mb-6 opacity-30 text-emerald-500"/>
                <h3 className="text-2xl font-heading mb-2">Assistant Tactique</h3>
                <p className="text-sm max-w-[200px]">Votre assistant IA est prêt à analyser votre onze de départ. Lancez une analyse pour obtenir des conseils.</p>
             </div>
           )}
        </div>
      </div>
    );
  };

  const renderMatchSetup = () => {
    const homeTeam = teams.find(t => t.id === matchHomeId);
    const awayTeam = teams.find(t => t.id === matchAwayId);
    return (
      <div className="max-w-[1900px] mx-auto p-6 animate-in zoom-in-95 duration-300 pb-24">
        <h2 className="text-6xl font-heading text-center mb-12 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400 drop-shadow-lg">PRÉPARATION DU MATCH</h2>
        <div className="flex flex-wrap justify-center gap-16 mb-12 bg-gray-800/80 p-8 rounded-3xl border border-gray-700 backdrop-blur-md shadow-2xl">
             <div>
               <label className="text-center block text-gray-400 text-xs uppercase font-bold mb-4 tracking-wider">Ballon Officiel</label>
               <div className="flex justify-center gap-4">
                 {balls.map(b => (
                   <div key={b.id} className={`p-3 rounded-2xl border-2 cursor-pointer transition-all hover:scale-110 ${selectedBall.id === b.id ? 'bg-white/10 border-white scale-110 shadow-lg' : 'border-gray-600 opacity-50 grayscale'}`} onClick={() => setSelectedBall(b)}>
                     <img src={b.imageUrl} className="w-14 h-14 object-contain" title={b.name} />
                   </div>
                 ))}
               </div>
             </div>
             <div className="w-px bg-gray-700 h-24 hidden md:block"></div>
             <div>
                <label className="text-center block text-gray-400 text-xs uppercase font-bold mb-4 tracking-wider">Terrain & Pelouse</label>
                <div className="flex justify-center gap-3">
                  {PITCHES.slice(0, 4).map((p, i) => (
                    <img key={i} src={p} className={`w-16 h-24 object-cover rounded-lg border-2 cursor-pointer transition-all hover:scale-105 ${selectedPitch === p ? 'border-emerald-500 ring-4 ring-emerald-500/20' : 'border-gray-600 opacity-50'}`} onClick={() => setSelectedPitch(p)} />
                  ))}
                </div>
             </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <div className="flex flex-col gap-6">
            <div className="bg-gray-800 p-6 rounded-3xl border-2 border-emerald-900 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-3 bg-emerald-500"></div>
                <div className="flex justify-between items-center mb-6">
                    <div className="text-emerald-500 font-bold uppercase tracking-widest text-sm bg-emerald-900/20 px-3 py-1 rounded-full">Domicile</div>
                    <div className="font-heading text-5xl font-bold">{homeTeam?.name || '---'}</div>
                </div>
                <select className="w-full bg-gray-900 border border-gray-600 rounded-xl p-4 text-xl text-white mb-2 focus:border-emerald-500 outline-none" value={matchHomeId} onChange={e => setMatchHomeId(e.target.value)}>
                  <option value="">Sélectionner une équipe...</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
            </div>
            <div className="w-full aspect-[3/4] max-w-[650px] mx-auto shadow-2xl transform hover:scale-[1.01] transition-transform duration-500">
               {homeTeam ? <Pitch pitchUrl={selectedPitch} team={homeTeam} /> : <div className="w-full h-full bg-black/40 rounded-3xl border-4 border-dashed border-emerald-900/50 flex items-center justify-center flex-col gap-4"><Shield size={80} className="text-emerald-900"/><span className="text-emerald-800 font-bold uppercase">En attente</span></div>}
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <div className="bg-gray-800 p-6 rounded-3xl border-2 border-indigo-900 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-3 bg-indigo-500"></div>
                <div className="flex justify-between items-center mb-6">
                    <div className="text-indigo-500 font-bold uppercase tracking-widest text-sm bg-indigo-900/20 px-3 py-1 rounded-full">Extérieur</div>
                    <div className="font-heading text-5xl font-bold">{awayTeam?.name || '---'}</div>
                </div>
                <select className="w-full bg-gray-900 border border-gray-600 rounded-xl p-4 text-xl text-white mb-2 focus:border-indigo-500 outline-none" value={matchAwayId} onChange={e => setMatchAwayId(e.target.value)}>
                  <option value="">Sélectionner une équipe...</option>
                  {teams.filter(t => t.id !== matchHomeId).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                 {matchAwayId ? null : (<div className="text-right"><button onClick={() => { handleStartBuilder(); }} className="text-sm text-indigo-400 hover:text-white underline mt-2 font-bold">+ Créer nouvelle équipe</button></div>)}
            </div>
             <div className="w-full aspect-[3/4] max-w-[650px] mx-auto shadow-2xl transform hover:scale-[1.01] transition-transform duration-500">
                {awayTeam ? <Pitch pitchUrl={selectedPitch} team={awayTeam} /> : <div className="w-full h-full bg-black/40 rounded-3xl border-4 border-dashed border-indigo-900/50 flex items-center justify-center flex-col gap-4"><Trophy size={80} className="text-indigo-900"/><span className="text-indigo-800 font-bold uppercase">En attente</span></div>}
             </div>
          </div>
        </div>
        <div className="fixed bottom-0 left-0 w-full bg-gray-900/90 backdrop-blur-md p-6 border-t border-gray-700 z-50 flex justify-center gap-8 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
           <button onClick={() => setView('HOME')} className="px-10 py-4 rounded-full bg-gray-800 text-gray-400 font-bold hover:bg-gray-700 transition-all border border-gray-600 text-lg">Annuler</button>
           <button disabled={!matchHomeId || !matchAwayId || isLoading} onClick={handleSimulate} className="px-16 py-4 rounded-full bg-gradient-to-r from-emerald-600 to-indigo-600 text-white font-bold text-2xl shadow-lg hover:scale-105 transition-transform flex items-center gap-4 disabled:opacity-50 disabled:grayscale ring-4 ring-transparent hover:ring-emerald-500/30">
             {isLoading ? <RotateCcw className="animate-spin"/> : <PlayCircle size={32}/>} JOUER LE MATCH
           </button>
        </div>
      </div>
    );
  };

  const renderSimulation = () => {
    const home = teams.find(t => t.id === matchHomeId);
    const away = teams.find(t => t.id === matchAwayId);
    if (!home || !away || !matchResult) return null;
    return (
      <div className="max-w-[1900px] mx-auto p-4 animate-in slide-in-from-bottom-8 duration-700 pb-20">
         <div className="bg-gray-900 rounded-[3rem] border border-gray-700 shadow-2xl overflow-hidden mb-12 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 to-indigo-900/20"></div>
              <div className="p-10 md:p-14 relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                 <div className="text-center flex-1">
                    <div className="text-5xl md:text-7xl font-bold font-heading text-white drop-shadow-lg">{home.name}</div>
                    <div className="text-lg text-emerald-400 mt-2 font-bold uppercase tracking-[0.2em]">Domicile</div>
                 </div>
                 <div className="flex flex-col items-center px-8 bg-black/30 rounded-3xl p-6 border border-white/10 backdrop-blur-sm">
                     <div className="text-9xl font-heading font-bold text-white flex items-center gap-8 shadow-black drop-shadow-2xl">
                         <span>{matchResult.scoreHome}</span>
                         <span className="text-gray-600 text-7xl">-</span>
                         <span>{matchResult.scoreAway}</span>
                     </div>
                     <div className="text-gray-400 font-bold text-2xl uppercase tracking-[0.3em] mt-4">Terminé</div>
                 </div>
                 <div className="text-center flex-1">
                    <div className="text-5xl md:text-7xl font-bold font-heading text-white drop-shadow-lg">{away.name}</div>
                    <div className="text-lg text-indigo-400 mt-2 font-bold uppercase tracking-[0.2em]">Extérieur</div>
                 </div>
              </div>
              <div className="bg-gradient-to-r from-transparent via-black/50 to-transparent p-4 text-center">
                 <span className="text-yellow-500 font-bold uppercase tracking-widest text-lg">MVP DU MATCH</span>
                 <span className="text-white font-bold ml-4 text-2xl font-heading">{matchResult.mvp}</span>
              </div>
         </div>
         <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
            <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-4">
                    <h4 className="text-center text-emerald-500 font-bold uppercase text-lg tracking-widest bg-emerald-900/20 py-2 rounded-xl">Formation {home.name}</h4>
                    <Pitch pitchUrl={selectedPitch} team={home} ball={selectedBall} showBall={true} onPlayerClick={(p) => setShowDetailsModal({type: 'player', data: p})} onCoachClick={(c) => setShowDetailsModal({type: 'coach', data: c})} />
                </div>
                <div className="flex flex-col gap-4">
                    <h4 className="text-center text-indigo-500 font-bold uppercase text-lg tracking-widest bg-indigo-900/20 py-2 rounded-xl">Formation {away.name}</h4>
                    <Pitch pitchUrl={selectedPitch} team={away} onPlayerClick={(p) => setShowDetailsModal({type: 'player', data: p})} onCoachClick={(c) => setShowDetailsModal({type: 'coach', data: c})} />
                </div>
            </div>
            <div className="xl:col-span-4 space-y-8">
                <div className="bg-gray-800 rounded-3xl p-8 border border-gray-700 shadow-xl">
                <h3 className="font-bold text-white mb-6 flex items-center gap-4 text-3xl font-heading border-b border-gray-700 pb-4"><Trophy size={32} className="text-yellow-500"/> Faits Marquants</h3>
                <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                    {matchResult.highlights.map((h, i) => (
                    <div key={i} className="flex gap-4 text-base text-gray-300 group hover:bg-gray-700/50 p-3 rounded-xl transition-colors items-center">
                        <span className="text-indigo-400 font-bold font-mono whitespace-nowrap text-xl bg-gray-900 px-2 py-1 rounded w-16 text-center">{i * 12 + 5}'</span>
                        <span className="border-l-2 border-gray-600 pl-4">{h}</span>
                    </div>
                    ))}
                </div>
                </div>
                <div className="bg-gray-800 rounded-3xl p-8 border border-gray-700 shadow-xl">
                <h3 className="font-bold text-white mb-6 flex items-center gap-4 text-3xl font-heading border-b border-gray-700 pb-4"><BrainCircuit size={32} className="text-emerald-500"/> Analyse Tactique</h3>
                <p className="text-base text-gray-300 leading-loose italic border-l-4 border-emerald-500 pl-6 bg-gray-900/50 p-6 rounded-r-2xl">"{matchResult.analysis}"</p>
                </div>
                <div className="flex flex-col gap-4 mt-8">
                    <button onClick={handleStartMatchSetup} className="px-8 py-5 bg-indigo-600 rounded-2xl hover:bg-indigo-500 font-bold text-white shadow-xl transition-transform hover:scale-105 text-lg uppercase tracking-wider">Rejouer le Match</button>
                    <button onClick={() => setView('HOME')} className="px-8 py-5 bg-gray-700 rounded-2xl hover:bg-gray-600 font-bold text-gray-200 border border-gray-600 text-lg uppercase tracking-wider">Retour Accueil</button>
                </div>
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0f18] text-gray-100 font-sans pb-20 selection:bg-emerald-500 selection:text-white">
      {renderBanner()}
      
      <main className="w-full mt-6">
        {view === 'HOME' && renderHome()}
        {view === 'BUILDER' && renderBuilder()}
        {view === 'MATCH_SETUP' && renderMatchSetup()}
        {view === 'SIMULATION' && renderSimulation()}
      </main>

      {/* --- MODAL: PLAYER SELECTION --- */}
      <Modal 
        isOpen={showPlayerModal} 
        onClose={() => {setShowPlayerModal(false); setInputName(''); setManualImageUrl('');}} 
        title={`CHOIX DU ${activeSlot === 0 ? 'GARDIEN' : 'JOUEUR'}`}
        actions={
            <div className="w-full">
                <button 
                  onClick={handleStartCreateManual} 
                  className="w-full bg-emerald-700 hover:bg-emerald-600 py-3 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 mb-2"
                >
                  <UserPlus size={18} /> AJOUTER UN NOUVEAU JOUEUR
                </button>
            </div>
        }
      >
        <div className="space-y-6 max-h-[500px]">
          {/* Grouped Display */}
          {Object.entries(getGroupedPlayers()).map(([groupName, players]) => (
            players.length > 0 && (
              <div key={groupName}>
                <h4 className="text-emerald-500 font-bold uppercase text-xs tracking-widest border-b border-gray-800 pb-2 mb-3 sticky top-0 bg-gray-900 z-10">{groupName}</h4>
                <div className="space-y-2">
                  {players.map(p => (
                    <PlayerCard 
                      key={p.id} 
                      player={p} 
                      compact={true} 
                      onEdit={handleEditPlayerStart}
                      onDelete={handleDeletePlayer}
                      onSelect={() => {
                        if (activeSlot !== null && currentTeam) {
                          const newPlayers = [...currentTeam.players];
                          newPlayers[activeSlot] = p;
                          setCurrentTeam({ ...currentTeam, players: newPlayers });
                          setActiveSlot(null);
                          setShowPlayerModal(false);
                        }
                      }}
                    />
                  ))}
                </div>
              </div>
            )
          ))}

          {getFilteredPlayers().length === 0 && (
             <div className="text-gray-500 text-center py-10 border-2 border-dashed border-gray-700 rounded-xl bg-gray-800/30">
               <UserPlus size={48} className="mx-auto mb-4 opacity-50"/>
               <p className="font-bold text-gray-300">Aucun {activeSlot === 0 ? 'Gardien' : 'Joueur'} disponible.</p>
               <p className="text-xs mt-2">Cliquez sur "Ajouter un Nouveau Joueur" ci-dessous.</p>
             </div>
          )}
        </div>
      </Modal>

      {/* --- MODAL: CREATE / EDIT PLAYER (UNIFIED) --- */}
      <Modal
        isOpen={!!editingPlayer}
        onClose={() => setEditingPlayer(null)}
        title={isCreatingNew ? "CRÉER UN JOUEUR" : "MODIFIER LE JOUEUR"}
        actions={
          <button onClick={handleSaveEditedPlayer} className="bg-emerald-600 hover:bg-emerald-500 w-full py-3 rounded-xl font-bold text-white shadow-lg flex justify-center items-center gap-2">
            <Save size={18} /> {isCreatingNew ? "AJOUTER À LA LISTE" : "SAUVEGARDER LES MODIFICATIONS"}
          </button>
        }
      >
         {editingPlayer && (
           <div className="space-y-6">
              <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="text-xs text-gray-400 font-bold uppercase mb-2 block tracking-wider">Nom du Joueur</label>
                    <input className="w-full bg-gray-800 border-2 border-gray-700 rounded-xl p-3 text-white outline-none focus:border-emerald-500 transition-colors font-bold text-lg" value={editingPlayer.name} onChange={e => setEditingPlayer({...editingPlayer, name: e.target.value})} placeholder="Ex: Zidane"/>
                  </div>
                  <button 
                    onClick={handleAutoFillPlayer}
                    disabled={isLoading}
                    className="mb-0.5 bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl font-bold flex items-center gap-2 shadow-lg h-[54px]"
                    title="Remplir automatiquement stats et infos via IA"
                  >
                     {isLoading ? <RotateCcw className="animate-spin" size={20} /> : <Wand2 size={20} />} 
                     <span className="hidden sm:inline text-xs uppercase font-bold">Auto-Remplir (IA)</span>
                  </button>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 <div>
                    <label className="text-xs text-gray-400 font-bold uppercase mb-2 block tracking-wider">Note (1-99)</label>
                    <input type="number" className="w-full bg-gray-800 border-2 border-gray-700 rounded-xl p-3 text-white outline-none focus:border-emerald-500 transition-colors font-mono" value={editingPlayer.rating} onChange={e => setEditingPlayer({...editingPlayer, rating: parseInt(e.target.value) || 0})} />
                 </div>
                 <div>
                    <label className="text-xs text-gray-400 font-bold uppercase mb-2 block tracking-wider">Poste</label>
                    <select className="w-full bg-gray-800 border-2 border-gray-700 rounded-xl p-3 text-white outline-none focus:border-emerald-500 transition-colors" value={editingPlayer.position} onChange={e => setEditingPlayer({...editingPlayer, position: e.target.value as Position})}>
                       <option value={Position.GK}>GK (Gardien)</option>
                       <option value={Position.DEF}>DEF (Défenseur)</option>
                       <option value={Position.MID}>MID (Milieu)</option>
                       <option value={Position.FWD}>FWD (Attaquant)</option>
                    </select>
                 </div>
              </div>
              
              <div className="bg-gray-800/50 p-4 rounded-2xl border border-gray-700">
                <label className="text-xs text-emerald-400 font-bold uppercase mb-2 block tracking-wider flex items-center gap-2"><ImageIcon size={14}/> URL PHOTO (Avatar)</label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-xl p-3 text-sm text-white outline-none focus:border-emerald-500 placeholder-gray-600" value={editingPlayer.photoUrl || ''} onChange={e => setEditingPlayer({...editingPlayer, photoUrl: e.target.value})} placeholder="Coller l'adresse de l'image ici..." />
                    <p className="text-[10px] text-gray-500 mt-2 leading-relaxed">
                      L'IA remplira les stats, mais <strong>ne touchera pas à ce lien</strong> si vous en mettez un.
                    </p>
                  </div>
                  <div className="shrink-0">
                    <img src={editingPlayer.photoUrl || DEFAULT_AVATAR} className="w-20 h-20 rounded-full border-4 border-gray-700 object-cover bg-gray-900" />
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-800 pt-4">
                <label className="text-xs text-gray-400 font-bold uppercase mb-3 block tracking-wider">Statistiques (Modifiables)</label>
                <div className="grid grid-cols-3 gap-3">
                    {Object.keys(editingPlayer.stats).map(key => (
                        <div key={key}>
                            <label className="text-[9px] uppercase text-gray-500 font-bold block mb-1">{key}</label>
                            <input type="number" className="w-full bg-gray-900 border border-gray-700 rounded p-1 text-center text-sm" value={editingPlayer.stats[key as keyof typeof editingPlayer.stats]} onChange={e => setEditingPlayer({...editingPlayer, stats: {...editingPlayer.stats, [key]: parseInt(e.target.value)}})} />
                        </div>
                    ))}
                </div>
              </div>
           </div>
         )}
      </Modal>

      {/* --- MODAL: COACH SELECTION --- */}
      <Modal 
        isOpen={showCoachModal} 
        onClose={() => {setShowCoachModal(false); setInputName(''); setManualImageUrl('');}} 
        title="CHOISIR UN ENTRAÎNEUR"
        actions={
          <div className="w-full flex flex-col gap-4">
             <div className="flex gap-2">
                <input 
                  className="flex-1 bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-sm text-white focus:border-emerald-500 outline-none" 
                  placeholder="Nom de l'entraîneur (ex: Ancelotti)..."
                  value={inputName}
                  onChange={e => setInputName(e.target.value)}
                />
                <button 
                  onClick={handleGenerateCoach} 
                  className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg transition-colors text-white"
                  disabled={isLoading}
                >
                  {isLoading ? <RotateCcw className="animate-spin" size={18}/> : <BrainCircuit size={18}/>} AUTO-GÉNÉRER
                </button>
             </div>
             <div className="flex gap-2 items-center bg-gray-900/50 p-2 rounded-lg border border-gray-700">
                <span className="text-xs text-emerald-500 font-bold uppercase whitespace-nowrap px-2">OU COLLER URL IMAGE:</span>
                <input 
                  className="flex-1 bg-transparent border-none text-xs text-white focus:ring-0 outline-none placeholder-gray-600" 
                  placeholder="https://..."
                  value={manualImageUrl}
                  onChange={e => setManualImageUrl(e.target.value)}
                />
             </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-3 max-h-[500px]">
          {coachesPool.map(c => (
            <div key={c.id} onClick={() => {
              if (currentTeam) setCurrentTeam({...currentTeam, coach: c});
              setShowCoachModal(false);
            }} className="flex items-center gap-4 p-4 bg-gray-800 rounded-xl cursor-pointer hover:bg-gray-700 border border-gray-700 hover:border-emerald-500 transition-all">
               <img src={c.photoUrl || DEFAULT_AVATAR} className="w-14 h-14 rounded-full object-cover border-2 border-yellow-600"/>
               <div>
                 <div className="font-bold text-white text-xl">{c.name}</div>
                 <div className="text-xs text-yellow-500 uppercase font-bold tracking-wide">{c.tacticalStyle}</div>
               </div>
            </div>
          ))}
          {coachesPool.length === 0 && (
             <div className="text-gray-500 text-center py-10 border-2 border-dashed border-gray-700 rounded-xl">
               Aucun coach disponible.<br/>Générez-en un !
             </div>
          )}
        </div>
      </Modal>

      {/* --- MODAL: DETAILS --- */}
      <Modal isOpen={!!showDetailsModal} onClose={() => setShowDetailsModal(null)} title="FICHE TECHNIQUE">
         {showDetailsModal?.type === 'player' && (
           <div className="flex flex-col items-center">
              <div className="w-48 h-48 rounded-full border-[6px] border-emerald-500 shadow-2xl mb-6 overflow-hidden bg-gray-800">
                <img src={showDetailsModal.data.photoUrl || DEFAULT_AVATAR} className="w-full h-full object-cover" />
              </div>
              <h2 className="text-5xl font-heading font-bold text-white mb-2">{showDetailsModal.data.name}</h2>
              <div className="flex items-center gap-3 mb-8">
                 <span className="px-4 py-1 bg-emerald-900 text-emerald-400 rounded-full text-base font-bold uppercase tracking-wider">{showDetailsModal.data.position}</span>
                 <span className="text-3xl font-bold font-heading text-white bg-gray-700 px-4 rounded-lg">{showDetailsModal.data.rating}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-6 w-full bg-gray-800 p-8 rounded-3xl border border-gray-700 shadow-xl mb-8">
                 <div className="flex flex-col"><span className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Club</span> <span className="text-white font-bold text-lg">{showDetailsModal.data.club || 'Libre'}</span></div>
                 <div className="flex flex-col"><span className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Nationalité</span> <span className="text-white font-bold text-lg">{showDetailsModal.data.nationality || 'N/A'}</span></div>
                 <div className="flex flex-col"><span className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Age</span> <span className="text-white font-bold text-lg">{showDetailsModal.data.age || 'N/A'} ans</span></div>
                 <div className="flex flex-col"><span className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Valeur</span> <span className="text-emerald-400 font-bold text-lg">{showDetailsModal.data.marketValue || 'N/A'}</span></div>
              </div>

              <div className="grid grid-cols-3 gap-4 w-full mb-8">
                 {Object.entries(showDetailsModal.data.stats).map(([key, val]) => (
                   <div key={key} className="bg-gray-800 p-4 rounded-xl text-center border border-gray-700">
                     <div className="text-[10px] uppercase text-gray-500 font-bold mb-1 tracking-wider">{key}</div>
                     <div className="font-bold text-3xl text-white font-heading">{val as number}</div>
                   </div>
                 ))}
              </div>

              {/* ACTION BUTTONS IN DETAILS */}
              <div className="flex gap-4 w-full">
                  <button 
                    onClick={() => { setShowDetailsModal(null); handleEditPlayerStart(showDetailsModal.data); }}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2"
                  >
                     <Edit2 size={18} /> MODIFIER PROFIL
                  </button>
                  <button 
                    onClick={() => { if(window.confirm('Confirmer la suppression ?')) handleDeletePlayer(showDetailsModal.data.id); }}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold flex items-center justify-center gap-2"
                  >
                     <Trash2 size={18} /> SUPPRIMER
                  </button>
              </div>
           </div>
         )}
         {showDetailsModal?.type === 'coach' && (
           <div className="flex flex-col items-center p-4">
             <div className="w-48 h-48 rounded-full border-[6px] border-yellow-500 shadow-2xl mb-6 overflow-hidden bg-gray-800">
                <img src={showDetailsModal.data.photoUrl || DEFAULT_AVATAR} className="w-full h-full object-cover" />
             </div>
             <h2 className="text-5xl font-heading font-bold text-white mb-2">{showDetailsModal.data.name}</h2>
             <div className="px-5 py-2 bg-yellow-900/30 text-yellow-500 border border-yellow-600/30 rounded-full text-base font-bold uppercase tracking-widest mb-10">
                 {showDetailsModal.data.tacticalStyle}
             </div>
             
             <div className="bg-gray-800 p-8 rounded-2xl border-l-4 border-yellow-500 w-full mb-8 shadow-lg">
                <p className="text-center text-gray-300 italic text-xl leading-relaxed">
                "Le style <span className="text-yellow-400 font-bold">{showDetailsModal.data.tacticalStyle}</span> favorise une approche dynamique et structurée du jeu."
                </p>
             </div>

             <button 
               onClick={async () => {
                  setIsLoading(true);
                  const txt = await geminiService.analyzeCoachPotential(showDetailsModal.data, currentTeam?.players || []);
                  alert(txt);
                  setIsLoading(false);
               }}
               disabled={isLoading}
               className="w-full bg-gray-700 hover:bg-white hover:text-black py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg text-white text-lg"
             >
               {isLoading ? <RotateCcw className="animate-spin"/> : <BrainCircuit/>} DEMANDER L'AVIS DU COACH
             </button>
           </div>
         )}
      </Modal>

    </div>
  );
};

export default App;