import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, Loader2, Star, Plus } from 'lucide-react';
import PokemonInfoModal from './PokemonInfoModal';
import { motion, AnimatePresence } from 'framer-motion';
import { getFavorites, removeFavorite, addFavorite, getTeams, createTeam, addTeamMember } from '../api';

const TYPE_COLORS = {
  normal: 'bg-gray-400',
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  electric: 'bg-yellow-400',
  grass: 'bg-green-500',
  ice: 'bg-cyan-300',
  fighting: 'bg-orange-700',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-500',
  rock: 'bg-yellow-700',
  ghost: 'bg-purple-700',
  dragon: 'bg-indigo-600',
  dark: 'bg-gray-800',
  steel: 'bg-slate-500',
  fairy: 'bg-pink-300',
};

const ALL_TYPES = Object.keys(TYPE_COLORS);
const ALL_GENS = Array.from({ length: 9 }, (_, i) => i + 1);

export default function PokeSearch() {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedGens, setSelectedGens] = useState([]);
  const [isStrictFilter, setIsStrictFilter] = useState(true);
  
  // Favorites State
  const [favorites, setFavorites] = useState([]);

  // Teams State
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    Promise.all([getFavorites(), getTeams()])
      .then(([favs, tms]) => {
        setFavorites(favs);
        setTeams(tms);
      })
      .catch(console.error);
  }, []);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [selectedPokemonForTeam, setSelectedPokemonForTeam] = useState(null);
  const [newTeamName, setNewTeamName] = useState('');
  
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [selectedPokemonForInfo, setSelectedPokemonForInfo] = useState(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50; // 5 cols x 10 rows
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const fetchPokemons = async () => {
      const query = `
        query {
          pokemon_v2_pokemon(where: {id: {_lte: 1025}}) {
            id
            name
            pokemon_v2_pokemontypes {
              pokemon_v2_type {
                name
              }
            }
            pokemon_v2_pokemonspecy {
              generation_id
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
        
        const formattedPokemons = data.data.pokemon_v2_pokemon.map(p => ({
          id: p.id,
          name: p.name,
          types: p.pokemon_v2_pokemontypes.map(pt => pt.pokemon_v2_type.name),
          generation: p.pokemon_v2_pokemonspecy?.generation_id || 1,
        }));
        
        setPokemons(formattedPokemons);
      } catch (error) {
        console.error("Error fetching pokemons:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPokemons();
  }, []);

  const filteredPokemons = useMemo(() => {
    let result = pokemons;

    if (searchTerm) {
      result = result.filter(p => p.name.toLowerCase().startsWith(searchTerm.toLowerCase()));
    }
    if (selectedTypes.length > 0) {
      if (isStrictFilter) {
        result = result.filter(p => p.types.every(t => selectedTypes.includes(t)));
      } else {
        result = result.filter(p => p.types.some(t => selectedTypes.includes(t)));
      }
    }
    if (selectedGens.length > 0) {
      result = result.filter(p => selectedGens.includes(p.generation));
    }

    return result;
  }, [pokemons, searchTerm, selectedTypes, selectedGens, isStrictFilter]);

  const totalPages = Math.ceil(filteredPokemons.length / itemsPerPage);
  
  // Reset page to 1 whenever any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedTypes, selectedGens, isStrictFilter]);

  // Scroll to top when page or filters change
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPage, filteredPokemons]);

  const currentPokemons = filteredPokemons.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleType = (type) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const toggleGen = (gen) => {
    setSelectedGens(prev => prev.includes(gen) ? prev.filter(g => g !== gen) : [...prev, gen]);
  };

  const toggleFavorite = async (id) => {
    const isFav = favorites.includes(id);
    setFavorites(prev => isFav ? prev.filter(fId => fId !== id) : [...prev, id]);
    try {
      if (isFav) await removeFavorite(id);
      else await addFavorite(id);
    } catch (e) {}
  };

  const addToTeam = async (teamId) => {
    setTeams(prev => prev.map(t => {
      if (t.id === teamId && t.pokemons.length < 6 && !t.pokemons.includes(selectedPokemonForTeam.id)) {
        return { ...t, pokemons: [...t.pokemons, selectedPokemonForTeam.id] };
      }
      return t;
    }));
    try { await addTeamMember(teamId, selectedPokemonForTeam.id); } catch(e){}
    setTeamModalOpen(false);
    setSelectedPokemonForTeam(null);
  };

  const createNewTeam = async () => {
    if (!newTeamName.trim() || !selectedPokemonForTeam) return;
    try {
      const res = await createTeam(newTeamName.trim());
      await addTeamMember(res.id, selectedPokemonForTeam.id);
      res.pokemons = [selectedPokemonForTeam.id];
      setTeams(prev => [...prev, res]);
    } catch(err){}
    setNewTeamName('');
    setTeamModalOpen(false);
    setSelectedPokemonForTeam(null);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-poke-300">
        <Loader2 size={64} className="animate-spin mb-4" />
        <h2 className="font-clash text-2xl animate-pulse tracking-widest">Cargando PokeDex...</h2>
      </div>
    );
  }

  return (
    <div className="flex w-full h-full gap-6 overflow-hidden">
      
      {/* Sidebar Filters */}
      <aside className="w-64 flex-shrink-0 h-full flex flex-col bg-surface/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 overflow-y-auto custom-scrollbar">
        <div className="flex items-center gap-2 mb-6 text-poke-300 border-b border-white/10 pb-4">
          <Filter size={24} />
          <h2 className="font-clash text-xl font-bold tracking-wide">Filtros</h2>
        </div>

        {/* Generaciones */}
        <div className="mb-6">
          <h3 className="font-clash text-sm text-gray-400 uppercase tracking-widest mb-3">Generación</h3>
          <div className="grid grid-cols-3 gap-2">
            {ALL_GENS.map(gen => (
              <button
                key={gen}
                onClick={() => toggleGen(gen)}
                className={`py-1.5 rounded-lg text-sm font-bold border transition-all ${
                  selectedGens.includes(gen) 
                    ? 'bg-poke-300/20 border-poke-300 text-poke-300' 
                    : 'border-white/10 text-gray-400 hover:border-white/30'
                }`}
              >
                {gen}
              </button>
            ))}
          </div>
        </div>

        {/* Tipos */}
        <div>
          <h3 className="font-clash text-sm text-gray-400 uppercase tracking-widest mb-3">Tipos</h3>
          <div className="flex flex-wrap gap-2 mb-6">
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

          {/* Configuración de Coincidencia (Toggle) */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <h3 className="font-clash text-sm text-gray-300 uppercase tracking-widest mb-3">Modo de Búsqueda</h3>
            <div className="flex items-center justify-between cursor-pointer group" onClick={() => setIsStrictFilter(!isStrictFilter)}>
              <div className="flex flex-col">
                <span className={`text-sm font-bold transition-colors ${isStrictFilter ? 'text-poke-300' : 'text-purple-400'}`}>
                  {isStrictFilter ? 'Estricto' : 'Flexible'}
                </span>
                <span className="text-xs text-gray-500 mt-0.5 leading-tight group-hover:text-gray-400 transition-colors">
                  {isStrictFilter ? 'Coincidencia exacta' : 'Cualquier coincidencia'}
                </span>
              </div>
              
              {/* Toggle Switch UI */}
              <div className={`w-12 h-6 rounded-full relative transition-colors duration-300 flex-shrink-0 ${isStrictFilter ? 'bg-poke-300/30 border border-poke-300/50' : 'bg-purple-500/30 border border-purple-500/50'}`}>
                <motion.div 
                  className={`w-4 h-4 rounded-full absolute top-[3px] ${isStrictFilter ? 'bg-poke-300' : 'bg-purple-400'}`}
                  initial={false}
                  animate={{ x: isStrictFilter ? 26 : 4 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 h-full flex flex-col min-w-0">
        
        {/* Search Bar */}
        <div className="mb-4 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="text-poke-300" size={20} />
          </div>
          <input
            type="text"
            placeholder="Buscar Pokémon por nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface/40 backdrop-blur-md border border-white/10 text-white rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-poke-300 transition-colors font-jakarta placeholder-gray-500"
          />
        </div>

        {/* Grid Area with Scroll */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-4 pt-2">
          {currentPokemons.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-500 font-clash text-xl">
              No se encontraron Pokémon
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              <AnimatePresence>
                {currentPokemons.map((pokemon) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                    key={pokemon.id}
                    className="bg-surface/30 backdrop-blur-sm border border-white/10 hover:border-poke-300/50 rounded-xl p-4 flex flex-col items-center group transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-poke-300/20"
                  >
                    <div className="w-full flex justify-between items-start mb-2">
                      <span className="text-gray-500 text-xs font-bold tracking-widest font-clash">
                        #{String(pokemon.id).padStart(4, '0')}
                      </span>
                      <button 
                        onClick={() => toggleFavorite(pokemon.id)}
                        className="p-1.5 hover:bg-white/10 rounded-full transition-colors z-10"
                      >
                        <Star 
                          size={18} 
                          className={`transition-colors ${favorites.includes(pokemon.id) ? 'fill-yellow-400 text-yellow-400' : 'text-poke-300'}`} 
                        />
                      </button>
                    </div>
                    
                    <div className="h-20 w-20 flex items-center justify-center mb-2 relative">
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${pokemon.id}.gif`}
                        alt={pokemon.name}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
                        }}
                      />
                    </div>

                    <h3 className="font-clash font-bold text-white uppercase tracking-wider mb-2 text-center truncate w-full">
                      {pokemon.name}
                    </h3>
                    
                    <div className="flex flex-wrap justify-center gap-1 w-full mb-1">
                      {pokemon.types.map(type => (
                        <span 
                          key={type}
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full text-white ${TYPE_COLORS[type]}`}
                        >
                          {type}
                        </span>
                      ))}
                    </div>

                    {/* Botón Añadir al Equipo (Aparece en hover) */}
                    <div className="w-full overflow-hidden max-h-0 group-hover:max-h-24 opacity-0 group-hover:opacity-100 transition-all duration-300 mt-0 group-hover:mt-2 flex flex-col gap-2">
                      <button 
                        onClick={() => { setSelectedPokemonForInfo(pokemon); setInfoModalOpen(true); }}
                        className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg py-1.5 text-xs font-bold uppercase tracking-wider font-clash transition-colors"
                      >
                        Ver Info
                      </button>
                      <button 
                        onClick={() => { setSelectedPokemonForTeam(pokemon); setTeamModalOpen(true); }}
                        className="w-full bg-poke-300/20 hover:bg-poke-300/40 text-poke-300 border border-poke-300/30 rounded-lg py-1.5 text-xs font-bold uppercase tracking-wider font-clash transition-colors"
                      >
                        Añadir al Equipo
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-4 bg-surface/40 backdrop-blur-md border border-white/10 rounded-xl py-3 px-6 shrink-0">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-poke-300"
            >
              <ChevronLeft size={24} />
            </button>
            <span className="font-clash text-gray-300 tracking-widest font-bold">
              PAG {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-poke-300"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </div>

      {/* Modal de Equipos */}
      <AnimatePresence>
        {teamModalOpen && selectedPokemonForTeam && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#1a0f2e] border border-poke-300/40 rounded-2xl p-6 w-full max-w-md shadow-[0_0_50px_rgba(248,182,237,0.15)] relative"
            >
              <button onClick={() => setTeamModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">✕</button>
              
              <h2 className="font-clash text-2xl font-bold text-white mb-2 uppercase italic tracking-wide">Añadir a {selectedPokemonForTeam.name}</h2>
              <p className="text-gray-400 text-sm mb-6">Selecciona un equipo existente o crea uno nuevo (Máx. 6 Pokémon por equipo).</p>
              
              {/* Lista de Equipos */}
              <div className="max-h-60 overflow-y-auto custom-scrollbar pr-2 mb-4 space-y-2">
                {teams.length === 0 && (
                  <p className="text-poke-300 text-sm font-clash text-center py-4">No tienes equipos creados.</p>
                )}
                {teams.map(team => {
                  const isFull = team.pokemons.length >= 6;
                  const alreadyInTeam = team.pokemons.includes(selectedPokemonForTeam.id);
                  return (
                    <div 
                      key={team.id}
                      onClick={() => !isFull && !alreadyInTeam && addToTeam(team.id)}
                      className={`p-3 rounded-xl border flex justify-between items-center transition-all ${alreadyInTeam ? 'bg-poke-300/10 border-poke-300/30 cursor-not-allowed opacity-50' : isFull ? 'bg-red-500/10 border-red-500/20 cursor-not-allowed opacity-50' : 'bg-white/5 border-white/10 hover:border-poke-300/50 cursor-pointer hover:bg-white/10'}`}
                    >
                      <span className="font-clash font-bold text-white truncate max-w-[200px] uppercase tracking-wide">{team.name}</span>
                      <span className={`text-xs font-bold ${isFull ? 'text-red-400' : 'text-poke-300'}`}>{team.pokemons.length}/6</span>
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
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 text-white rounded-xl py-2 px-3 focus:outline-none focus:border-poke-300 transition-colors text-sm font-jakarta"
                  />
                  <button 
                    onClick={createNewTeam}
                    disabled={!newTeamName.trim()}
                    className="bg-poke-300 hover:bg-poke-400 text-surface font-bold uppercase tracking-wider font-clash px-4 rounded-xl text-sm transition-colors disabled:opacity-50"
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
