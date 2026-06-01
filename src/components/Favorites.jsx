import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Loader2, Star, Pin, Trash2, ChevronDown, ChevronUp, Swords, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PokemonInfoModal from './PokemonInfoModal';
import { getFavorites, removeFavorite, addFavorite, getTeams, createTeam, deleteTeam, addTeamMember, removeTeamMember } from '../api';

const TYPE_COLORS = {
  normal: 'bg-gray-400', fire: 'bg-red-500', water: 'bg-blue-500', electric: 'bg-yellow-400',
  grass: 'bg-green-500', ice: 'bg-cyan-300', fighting: 'bg-orange-700', poison: 'bg-purple-500',
  ground: 'bg-yellow-600', flying: 'bg-indigo-400', psychic: 'bg-pink-500', bug: 'bg-lime-500',
  rock: 'bg-yellow-700', ghost: 'bg-purple-700', dragon: 'bg-indigo-600', dark: 'bg-gray-800',
  steel: 'bg-slate-500', fairy: 'bg-pink-300',
};
const ALL_TYPES = Object.keys(TYPE_COLORS);

export default function Favorites() {
  const navigate = useNavigate();
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // TABS
  const [activeTab, setActiveTab] = useState('coleccion'); // 'coleccion' o 'equipos'

  // States
  const getSafeArray = (key) => {
    try {
      const val = localStorage.getItem(key);
      const parsed = val ? JSON.parse(val) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  };

  const [favorites, setFavorites] = useState([]);
  const [pinned, setPinned] = useState(() => getSafeArray('pokefav_pinned'));
  const [teams, setTeams] = useState([]);
  const [apiLoaded, setApiLoaded] = useState(false);
  const [expandedTeamId, setExpandedTeamId] = useState(null);
  const [newTeamName, setNewTeamName] = useState('');

  useEffect(() => {
    Promise.all([getFavorites(), getTeams()])
      .then(([favs, tms]) => {
        setFavorites(favs);
        setTeams(tms);
        setApiLoaded(true);
      })
      .catch(console.error);
  }, []);

  // Modals States
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: null, teamId: null, pokemonId: null });
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [selectedPokemonForTeam, setSelectedPokemonForTeam] = useState(null);
  const [modalNewTeamName, setModalNewTeamName] = useState('');

  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [selectedPokemonForInfo, setSelectedPokemonForInfo] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [isStrictFilter, setIsStrictFilter] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch logic
  useEffect(() => {
    if (!apiLoaded) return;
    const allTeamIds = teams.flatMap(t => t.pokemons);
    const uniqueIds = [...new Set([...favorites, ...allTeamIds])];

    if (uniqueIds.length === 0) {
      setPokemons([]);
      setLoading(false);
      return;
    }

    const fetchFavoritePokemons = async () => {
      const idsString = `[${uniqueIds.join(',')}]`;
      const query = `
        query {
          pokemon_v2_pokemon(where: {id: {_in: ${idsString}}}) {
            id
            name
            pokemon_v2_pokemontypes {
              pokemon_v2_type { name }
            }
          }
        }
      `;
      try {
        const response = await fetch('https://beta.pokeapi.co/graphql/v1beta', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query })
        });
        const data = await response.json();
        
        // Error boundary safe access
        if (data?.errors) {
          throw new Error("GraphQL Error");
        }
        
        const pokemonArray = data?.data?.pokemon_v2_pokemon || [];
        const formattedPokemons = pokemonArray.map(p => ({
          id: p.id,
          name: p.name,
          types: p.pokemon_v2_pokemontypes.map(pt => pt.pokemon_v2_type.name),
        }));
        setPokemons(formattedPokemons);
      } catch (err) {
        console.error("Error fetching favorites:", err);
        setError("Hubo un error al cargar tus Pokémon. Reintenta más tarde.");
      } finally {
        setLoading(false);
      }
    };
    fetchFavoritePokemons();
  }, [favorites, teams, apiLoaded]); 

  // Actions
  const toggleFavorite = async (id) => {
    const isFav = favorites.includes(id);
    setFavorites(prev => isFav ? prev.filter(fId => fId !== id) : [...prev, id]);
    setPinned(prev => prev.filter(pId => pId !== id)); // unpin always
    
    try {
      if (isFav) await removeFavorite(id);
      else await addFavorite(id);
    } catch (err) {
      console.error(err);
    }
  };

  const togglePin = (id) => {
    setPinned(prev => {
      const updated = prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id];
      localStorage.setItem('pokefav_pinned', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleType = (type) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const confirmRemoveFromTeam = (teamId, pokemonId) => {
    setDeleteConfirm({ isOpen: true, type: 'pokemon', teamId, pokemonId });
  };

  const confirmDeleteTeam = (teamId, e) => {
    e.stopPropagation();
    setDeleteConfirm({ isOpen: true, type: 'team', teamId, pokemonId: null });
  };

  const executeDelete = async () => {
    const { type, teamId, pokemonId } = deleteConfirm;
    if (type === 'team') {
      setTeams(prev => prev.filter(t => t.id !== teamId));
      if (expandedTeamId === teamId) setExpandedTeamId(null);
      try { await deleteTeam(teamId); } catch(e){}
    } else if (type === 'pokemon') {
      setTeams(prev => prev.map(t => {
        if (t.id === teamId) {
          return { ...t, pokemons: t.pokemons.filter(id => id !== pokemonId) };
        }
        return t;
      }));
      try { await removeTeamMember(teamId, pokemonId); } catch(e){}
    }
    setDeleteConfirm({ isOpen: false, type: null, teamId: null, pokemonId: null });
  };

  const handleOpenTeamModal = (pokemon) => {
    setSelectedPokemonForTeam(pokemon);
    setTeamModalOpen(true);
    setModalNewTeamName('');
  };

  const addToTeam = async (teamId) => {
    if (!selectedPokemonForTeam) return;
    setTeams(prev => prev.map(t => {
      if (t.id === teamId) {
        if (t.pokemons.includes(selectedPokemonForTeam.id) || t.pokemons.length >= 6) return t;
        return { ...t, pokemons: [...t.pokemons, selectedPokemonForTeam.id] };
      }
      return t;
    }));
    try { await addTeamMember(teamId, selectedPokemonForTeam.id); } catch(e){}
    setTeamModalOpen(false);
  };

  const createTeamFromModal = async () => {
    if (!modalNewTeamName.trim() || !selectedPokemonForTeam) return;
    try {
      const res = await createTeam(modalNewTeamName.trim());
      await addTeamMember(res.id, selectedPokemonForTeam.id);
      res.pokemons = [selectedPokemonForTeam.id];
      setTeams(prev => [...prev, res]);
    } catch (err) { console.error(err); }
    setTeamModalOpen(false);
  };

  const createNewTeam = async () => {
    if (!newTeamName.trim()) return;
    try {
      const res = await createTeam(newTeamName.trim());
      setTeams(prev => [...prev, res]);
    } catch(err){}
    setNewTeamName('');
  };

  // Derived Data for 'Coleccion' tab
  const displayPokemons = useMemo(() => {
    // Only display those that are actually favorited
    let result = pokemons.filter(p => favorites.includes(p.id));
    
    if (searchTerm) {
      result = result.filter(p => p.name.toLowerCase().startsWith(searchTerm.toLowerCase()));
    }
    if (selectedTypes.length > 0) {
      if (isStrictFilter) result = result.filter(p => p.types.every(t => selectedTypes.includes(t)));
      else result = result.filter(p => p.types.some(t => selectedTypes.includes(t)));
    }
    
    // Sort: Pinned first
    return result.sort((a, b) => {
      const aPinned = pinned.includes(a.id);
      const bPinned = pinned.includes(b.id);
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      return a.id - b.id;
    });
  }, [pokemons, favorites, searchTerm, selectedTypes, isStrictFilter, pinned]);

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-purple-400">
        <Loader2 size={64} className="animate-spin mb-4" />
        <h2 className="font-clash text-2xl animate-pulse tracking-widest">Cargando tu colección...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-red-400">
        <h2 className="font-clash text-2xl mb-4 tracking-widest">{error}</h2>
        <button onClick={() => window.location.reload()} className="border border-red-500/50 bg-red-500/10 px-6 py-2 rounded-xl">Reintentar</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full overflow-hidden">
      
      {/* TABS HEADER */}
      <div className="flex gap-4 mb-6 shrink-0 border-b border-white/10 pb-4">
        <button 
          onClick={() => setActiveTab('coleccion')}
          className={`px-6 py-3 rounded-t-xl font-clash text-xl font-bold uppercase tracking-widest transition-all ${activeTab === 'coleccion' ? 'text-poke-300 border-b-2 border-poke-300' : 'text-gray-500 hover:text-white'}`}
        >
          Mis Favoritos
        </button>
        <button 
          onClick={() => setActiveTab('equipos')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-clash text-xl font-bold uppercase tracking-widest transition-all ${activeTab === 'equipos' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-500 hover:text-white'}`}
        >
          <Swords size={20} />
          Mis Equipos
        </button>
      </div>

      {activeTab === 'coleccion' && (
        <div className="flex flex-col w-full h-full overflow-hidden">
          {/* Header & Horizontal Top Bar */}
          <div className="mb-6 flex-shrink-0 bg-surface/30 backdrop-blur-md border border-purple-500/20 rounded-2xl p-5 shadow-lg shadow-purple-500/5">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="w-full md:w-1/3 relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="text-purple-400" size={20} />
                </div>
                <input
                  type="text"
                  placeholder="Buscar en tus favoritos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-purple-400 transition-colors font-jakarta"
                />
              </div>
              
              <div className="flex gap-4 w-full md:w-auto">
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold font-clash uppercase tracking-wide transition-colors border ${showFilters ? 'bg-purple-500/20 border-purple-500 text-purple-400' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'}`}
                >
                  <Filter size={20} />
                  Filtros {selectedTypes.length > 0 && `(${selectedTypes.length})`}
                </button>
                <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-2 cursor-pointer group" onClick={() => setIsStrictFilter(!isStrictFilter)}>
                  <span className={`text-sm font-bold mr-3 font-clash uppercase tracking-wide transition-colors ${isStrictFilter ? 'text-poke-300' : 'text-purple-400'}`}>
                    {isStrictFilter ? 'ESTRICTO' : 'FLEXIBLE'}
                  </span>
                  <div className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${isStrictFilter ? 'bg-poke-300/30' : 'bg-purple-500/30'}`}>
                    <motion.div 
                      className={`w-3 h-3 rounded-full absolute top-1 ${isStrictFilter ? 'bg-poke-300' : 'bg-purple-400'}`}
                      animate={{ left: isStrictFilter ? 'calc(100% - 1rem)' : '0.25rem' }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Collapsible Filters Array */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 20 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2">
                    {ALL_TYPES.map(type => (
                      <button
                        key={type}
                        onClick={() => toggleType(type)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase transition-all border ${
                          selectedTypes.includes(type)
                            ? `${TYPE_COLORS[type]} border-transparent text-white shadow-[0_0_10px_rgba(255,255,255,0.3)]`
                            : 'bg-transparent border-white/20 text-gray-400 hover:border-white/50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Grid Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-4 pt-2">
            {favorites.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-center px-4">
                <Star size={80} className="text-gray-500 mb-6 opacity-50" strokeWidth={1} />
                <h2 className="font-clash font-black text-4xl text-white mb-4 uppercase tracking-wide">Aún no tienes favoritos</h2>
                <p className="text-gray-400 max-w-md text-lg">Ve a "Buscar", explora el catálogo completo y marca tus Pokémon preferidos.</p>
              </div>
            ) : displayPokemons.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-500 font-clash text-xl">
                No se encontraron Pokémon en tu colección con estos filtros
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                <AnimatePresence>
                  {displayPokemons.map((pokemon) => {
                    const isPinned = pinned.includes(pokemon.id);
                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        key={`fav-${pokemon.id}`}
                        className={`relative overflow-hidden bg-surface/30 backdrop-blur-sm border rounded-xl p-4 flex flex-col items-center group transition-all duration-300 hover:-translate-y-1 shadow-lg ${isPinned ? 'border-purple-400/60 shadow-purple-500/20' : 'border-white/10 hover:border-purple-400/40'}`}
                      >
                        <div className="w-full flex justify-between items-start mb-2">
                          <button 
                            onClick={() => togglePin(pokemon.id)}
                            className={`p-1.5 rounded-full transition-colors z-10 ${isPinned ? 'bg-purple-500/20 text-purple-400' : 'text-gray-500 hover:text-white hover:bg-white/10'}`}
                            title={isPinned ? "Desfijar" : "Fijar arriba"}
                          >
                            <Pin size={16} className={isPinned ? "fill-purple-400" : ""} />
                          </button>
                          
                          <button 
                            onClick={() => toggleFavorite(pokemon.id)}
                            className="p-1.5 hover:bg-red-500/20 rounded-full transition-colors z-10 group/star"
                            title="Eliminar de favoritos"
                          >
                            <Star size={18} className="fill-yellow-400 text-yellow-400 group-hover/star:hidden" />
                            <Star size={18} className="hidden group-hover/star:block text-red-400 fill-red-400" />
                          </button>
                        </div>
                        
                        <div className="h-20 w-20 flex items-center justify-center mb-2 relative">
                          <img
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${pokemon.id}.gif`}
                            alt={pokemon.name}
                            className="max-h-full max-w-full object-contain"
                            onError={(e) => { e.target.onerror = null; e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`; }}
                          />
                        </div>

                        <h3 className="font-clash font-bold text-white uppercase tracking-wider mb-2 text-center truncate w-full">{pokemon.name}</h3>
                        <div className="flex flex-wrap justify-center gap-1 w-full mb-1">
                          {pokemon.types.map(type => (
                            <span key={type} className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full text-white ${TYPE_COLORS[type]}`}>{type}</span>
                          ))}
                        </div>

                        {/* Botones */}
                        <div className="w-full overflow-hidden max-h-0 group-hover:max-h-24 opacity-0 group-hover:opacity-100 transition-all duration-300 mt-0 group-hover:mt-2 flex flex-col gap-2">
                          <button 
                            onClick={() => { setSelectedPokemonForInfo(pokemon); setInfoModalOpen(true); }}
                            className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg py-1.5 text-xs font-bold uppercase tracking-wider font-clash transition-colors"
                          >
                            Ver Info
                          </button>
                          <button 
                            onClick={() => handleOpenTeamModal(pokemon)}
                            className="w-full bg-purple-500/20 hover:bg-purple-500/40 text-purple-400 border border-purple-500/30 rounded-lg py-1.5 text-xs font-bold uppercase tracking-wider font-clash transition-colors"
                          >
                            Añadir al Equipo
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TEAMS TAB */}
      {activeTab === 'equipos' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Create Team Form */}
          <div className="mb-6 flex-shrink-0 bg-surface/30 backdrop-blur-md border border-purple-500/20 rounded-2xl p-5 shadow-lg shadow-purple-500/5">
            <h3 className="font-clash text-sm text-gray-300 uppercase tracking-widest mb-3">Crear Nuevo Equipo</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <input 
                type="text" 
                placeholder="Nombre de tu nuevo equipo..." 
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-purple-400 transition-colors font-jakarta"
              />
              <button 
                onClick={createNewTeam}
                disabled={!newTeamName.trim()}
                className="bg-purple-500/20 border border-purple-500 hover:bg-purple-500 text-purple-400 hover:text-white font-bold uppercase tracking-wider font-clash px-8 py-3 md:py-0 rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-purple-500/20 disabled:hover:text-purple-400"
              >
                Crear Equipo
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-4">
          {teams.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-center px-4">
              <Swords size={80} className="text-gray-500 mb-6 opacity-50" strokeWidth={1} />
              <h2 className="font-clash font-black text-4xl text-white mb-4 uppercase tracking-wide">Aún no tienes equipos</h2>
              <p className="text-gray-400 max-w-md text-lg">Ve a "Buscar", haz hover sobre un Pokémon y añádelo a un nuevo equipo.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {teams.map(team => {
                const isExpanded = expandedTeamId === team.id;
                const teamPokemons = team.pokemons.map(id => pokemons.find(p => p.id === id)).filter(Boolean);

                return (
                  <div key={team.id} className="bg-surface/30 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden transition-all">
                    {/* Team Header Accordion */}
                    <div 
                      onClick={() => setExpandedTeamId(isExpanded ? null : team.id)}
                      className="p-6 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-poke-300/20 text-poke-300 rounded-xl flex items-center justify-center">
                          <Swords size={24} />
                        </div>
                        <div>
                          <h3 className="font-clash font-black text-2xl text-white uppercase tracking-wider">{team.name}</h3>
                          <p className="text-gray-400 font-jakarta text-sm mt-1">{team.pokemons.length} de 6 Pokémon</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 md:gap-4 text-gray-400">
                        <button 
                          onClick={(e) => confirmDeleteTeam(team.id, e)}
                          className="p-2 hover:bg-red-500/20 rounded-lg text-gray-500 hover:text-red-500 transition-colors"
                          title="Eliminar Equipo completo"
                        >
                          <Trash2 size={22} />
                        </button>
                        {isExpanded ? <ChevronUp size={28} /> : <ChevronDown size={28} />}
                      </div>
                    </div>

                    {/* Team Body */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-white/10 bg-black/20"
                        >
                          <div className="p-6">
                            {teamPokemons.length === 0 ? (
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-center text-gray-500 py-4 font-clash">Este equipo está vacío.</p>
                                <button 
                                  onClick={() => navigate('/dashboard/search')}
                                  className="mt-2 bg-poke-300/20 hover:bg-poke-300/40 text-poke-300 border border-poke-300/50 rounded-xl px-6 py-2 font-bold font-clash uppercase tracking-wider transition-colors flex items-center gap-2"
                                >
                                  <Plus size={18} />
                                  Añadir Pokémon
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-col">
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                {teamPokemons.map(pokemon => (
                                  <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    key={`team-${team.id}-${pokemon.id}`}
                                    className="bg-surface/40 border border-white/10 hover:border-poke-300/50 rounded-xl p-4 flex flex-col items-center group transition-all duration-300 hover:-translate-y-1 relative"
                                  >
                                    <button 
                                      onClick={() => confirmRemoveFromTeam(team.id, pokemon.id)}
                                      className="absolute top-2 right-2 p-1.5 hover:bg-red-500/20 rounded-full transition-colors z-10"
                                      title="Expulsar del equipo"
                                    >
                                      <Trash2 size={16} className="text-poke-300 group-hover:text-red-500 transition-colors" />
                                    </button>
                                    
                                    <div className="h-16 w-16 flex items-center justify-center mb-2 mt-2">
                                      <img
                                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${pokemon.id}.gif`}
                                        alt={pokemon.name}
                                        className="max-h-full max-w-full object-contain"
                                        onError={(e) => { e.target.onerror = null; e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`; }}
                                      />
                                    </div>
                                    <h3 className="font-clash font-bold text-white uppercase text-xs text-center truncate w-full mb-1">{pokemon.name}</h3>
                                    <div className="flex flex-wrap justify-center gap-1 w-full mb-1">
                                      {pokemon.types.map(type => (
                                        <span key={type} className={`text-[8px] uppercase font-bold px-1.5 py-0.5 rounded-full text-white ${TYPE_COLORS[type]}`}>{type}</span>
                                      ))}
                                    </div>
                                    {/* Boton Ver Info en Teams */}
                                    <div className="w-full overflow-hidden max-h-0 group-hover:max-h-12 opacity-0 group-hover:opacity-100 transition-all duration-300 mt-0 group-hover:mt-2">
                                      <button 
                                        onClick={() => { setSelectedPokemonForInfo(pokemon); setInfoModalOpen(true); }}
                                        className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg py-1 text-[10px] font-bold uppercase tracking-wider font-clash transition-colors"
                                      >
                                        Ver Info
                                      </button>
                                    </div>
                                  </motion.div>
                                ))}
                                </div>
                                {teamPokemons.length < 6 && (
                                  <div className="mt-6 flex justify-center">
                                    <button 
                                      onClick={() => navigate('/dashboard/search')}
                                      className="bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 hover:border-poke-300/50 hover:text-poke-300 rounded-xl px-6 py-2 font-bold font-clash uppercase tracking-wider transition-colors flex items-center gap-2"
                                    >
                                      <Plus size={18} />
                                      Buscar más Pokémon
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#1a0f2e] border border-red-500/40 rounded-2xl p-6 w-full max-w-sm shadow-[0_0_50px_rgba(239,68,68,0.15)] relative text-center"
            >
              <Trash2 size={48} className="text-red-500 mx-auto mb-4" />
              <h2 className="font-clash text-2xl font-bold text-white mb-2 uppercase tracking-wide">¿Estás seguro?</h2>
              <p className="text-gray-400 text-sm mb-6">
                {deleteConfirm.type === 'team' 
                  ? 'Este equipo será eliminado de forma permanente y sus miembros regresarán a tu colección general.'
                  : 'Este Pokémon será expulsado del equipo, pero seguirá disponible en tu colección general.'}
              </p>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeleteConfirm({ isOpen: false, type: null, teamId: null, pokemonId: null })}
                  className="flex-1 py-3 px-4 rounded-xl font-bold uppercase tracking-widest text-sm bg-white/5 hover:bg-white/10 text-white transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={executeDelete}
                  className="flex-1 py-3 px-4 rounded-xl font-bold uppercase tracking-widest text-sm bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/50 transition-colors"
                >
                  Sí, Eliminar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Team Selection Modal (Añadir al Equipo) */}
      <AnimatePresence>
        {teamModalOpen && selectedPokemonForTeam && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#1a0f2e] border border-purple-500/40 rounded-2xl p-6 w-full max-w-md shadow-[0_0_50px_rgba(168,85,247,0.15)] relative"
            >
              <button onClick={() => setTeamModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">✕</button>
              
              <h2 className="font-clash text-2xl font-bold text-white mb-2 uppercase italic tracking-wide">Añadir a {selectedPokemonForTeam.name}</h2>
              <p className="text-gray-400 text-sm mb-6">Selecciona un equipo existente o crea uno nuevo (Máx. 6 Pokémon por equipo).</p>
              
              {/* Lista de Equipos */}
              <div className="max-h-60 overflow-y-auto custom-scrollbar pr-2 mb-4 space-y-2">
                {teams.length === 0 && (
                  <p className="text-purple-400 text-sm font-clash text-center py-4">No tienes equipos creados.</p>
                )}
                {teams.map(team => {
                  const isFull = team.pokemons.length >= 6;
                  const alreadyInTeam = team.pokemons.includes(selectedPokemonForTeam.id);
                  return (
                    <div 
                      key={team.id}
                      onClick={() => !isFull && !alreadyInTeam && addToTeam(team.id)}
                      className={`p-3 rounded-xl border flex justify-between items-center transition-all ${alreadyInTeam ? 'bg-purple-500/10 border-purple-500/30 cursor-not-allowed opacity-50' : isFull ? 'bg-red-500/10 border-red-500/20 cursor-not-allowed opacity-50' : 'bg-white/5 border-white/10 hover:border-purple-500/50 cursor-pointer hover:bg-white/10'}`}
                    >
                      <span className="font-clash font-bold text-white truncate max-w-[200px] uppercase tracking-wide">{team.name}</span>
                      <span className={`text-xs font-bold ${isFull ? 'text-red-400' : 'text-purple-400'}`}>{team.pokemons.length}/6</span>
                    </div>
                  );
                })}
              </div>

              {/* Crear Equipo */}
              <div className="pt-4 border-t border-white/10">
                <h3 className="font-clash text-sm text-gray-300 uppercase tracking-widest mb-3">Crear Nuevo Equipo</h3>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Nombre del equipo..." 
                    value={modalNewTeamName}
                    onChange={(e) => setModalNewTeamName(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 text-white rounded-xl py-2 px-3 focus:outline-none focus:border-purple-400 transition-colors text-sm font-jakarta"
                  />
                  <button 
                    onClick={createTeamFromModal}
                    disabled={!modalNewTeamName.trim()}
                    className="bg-purple-500 hover:bg-purple-600 text-white font-bold uppercase tracking-wider font-clash px-4 rounded-xl text-sm transition-colors disabled:opacity-50"
                  >
                    Crear
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Info */}
      <PokemonInfoModal 
        pokemon={selectedPokemonForInfo}
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
      />

    </div>
  );
}
