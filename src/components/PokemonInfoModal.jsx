import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Ruler, Weight, Shield, Swords, Zap, Activity, Info, X, Search } from 'lucide-react';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';

const TYPE_COLORS = {
  normal: 'bg-gray-400', fire: 'bg-red-500', water: 'bg-blue-500', electric: 'bg-yellow-400',
  grass: 'bg-green-500', ice: 'bg-cyan-300', fighting: 'bg-orange-700', poison: 'bg-purple-500',
  ground: 'bg-yellow-600', flying: 'bg-indigo-400', psychic: 'bg-pink-500', bug: 'bg-lime-500',
  rock: 'bg-yellow-700', ghost: 'bg-purple-700', dragon: 'bg-indigo-600', dark: 'bg-gray-800',
  steel: 'bg-slate-500', fairy: 'bg-pink-300',
};

const STAT_ICONS = {
  hp: <Activity size={16} />,
  attack: <Swords size={16} />,
  defense: <Shield size={16} />,
  'special-attack': <Zap size={16} />,
  'special-defense': <Shield size={16} />,
  speed: <Zap size={16} />
};

const STAT_COLORS = {
  hp: 'bg-green-500',
  attack: 'bg-red-500',
  defense: 'bg-blue-500',
  'special-attack': 'bg-pink-500',
  'special-defense': 'bg-purple-500',
  speed: 'bg-yellow-500'
};

export default function PokemonInfoModal({ pokemon, isOpen, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [moveSearch, setMoveSearch] = useState('');

  // Reset search when modal opens
  useEffect(() => {
    if (isOpen) setMoveSearch('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !pokemon) return;

    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      const query = `
        query {
          pokemon_v2_pokemon(where: {id: {_eq: ${pokemon.id}}}) {
            height
            weight
            pokemon_v2_pokemonspecy {
              pokemon_v2_pokemonspeciesflavortexts {
                flavor_text
                language_id
              }
            }
            pokemon_v2_pokemonstats {
              base_stat
              pokemon_v2_stat {
                name
              }
            }
            pokemon_v2_pokemonabilities {
              pokemon_v2_ability {
                name
              }
            }
            pokemon_v2_pokemonmoves(distinct_on: move_id) {
              pokemon_v2_move {
                name
                power
                pokemon_v2_type {
                  name
                }
              }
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
        
        if (data.errors || !data.data.pokemon_v2_pokemon.length) {
          throw new Error("No se pudo cargar la información.");
        }
        
        const raw = data.data.pokemon_v2_pokemon[0];
        
        // Find Spanish description (language_id: 7) or English (language_id: 9)
        const flavorTexts = raw.pokemon_v2_pokemonspecy.pokemon_v2_pokemonspeciesflavortexts;
        const spanishText = flavorTexts.find(f => f.language_id === 7);
        const englishText = flavorTexts.find(f => f.language_id === 9);
        const description = (spanishText || englishText)?.flavor_text.replace(/[\n\f\r]/g, ' ') || 'No hay descripción disponible para este Pokémon.';

        const stats = raw.pokemon_v2_pokemonstats.map(s => ({
          name: s.pokemon_v2_stat.name,
          value: s.base_stat
        }));

        const abilities = raw.pokemon_v2_pokemonabilities.map(a => a.pokemon_v2_ability.name);
        
        const moves = raw.pokemon_v2_pokemonmoves.map(m => ({
          name: m.pokemon_v2_move.name,
          power: m.pokemon_v2_move.power,
          type: m.pokemon_v2_move.pokemon_v2_type.name
        })).filter(m => m.name); // basic filter

        setDetails({
          height: raw.height / 10, // decimetres to metres
          weight: raw.weight / 10, // hectograms to kg
          description,
          stats,
          abilities,
          moves
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [isOpen, pokemon]);

  if (!isOpen || !pokemon) return null;

  const filteredMoves = details?.moves?.filter(m => m.name.toLowerCase().startsWith(moveSearch.toLowerCase())) || [];

  return createPortal(
    <AnimatePresence>
      {isOpen && (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-md">
        
        {/* Fake Logo on top of blur */}
        <div className="absolute top-6 left-8 flex items-center gap-4 z-50 pointer-events-none">
          <div className="w-16 h-16 flex items-center justify-center">
            <img src={pokeBallImg} alt="PokeFav Logo" className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(248,182,237,0.5)]" />
          </div>
          <h1 className="font-clash text-3xl text-poke-300 tracking-wide font-black italic">PokeFav</h1>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="bg-surface/90 border border-white/10 rounded-3xl w-full max-w-[1200px] shadow-[0_0_80px_rgba(248,182,237,0.1)] relative flex flex-col md:flex-row h-[90vh] md:h-[700px] mt-16"
        >
          {/* Botón de cerrar (Absoluto) */}
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 z-[60] w-10 h-10 bg-black/40 hover:bg-red-500/80 rounded-full flex items-center justify-center text-white transition-colors border border-white/10"
          >
            <X size={20} />
          </button>

          {/* LADO IZQUIERDO: Imagen */}
          <div className="w-full md:w-[25%] bg-black/40 p-8 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-white/10 shrink-0 rounded-t-3xl md:rounded-none md:rounded-l-3xl z-40">
            {/* Glow de fondo */}
            <div className="absolute inset-0 bg-gradient-to-br from-poke-300/20 to-purple-500/5 opacity-50 rounded-t-3xl md:rounded-none md:rounded-l-3xl"></div>
            
            <div className="relative z-50 w-full h-full flex items-center justify-center min-h-[300px]">
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${pokemon.id}.gif`}
                alt={pokemon.name}
                className="scale-[2.5] md:scale-[3] drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] [image-rendering:pixelated] z-50"
                onError={(e) => { e.target.onerror = null; e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`; e.target.className="scale-100 object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] z-50"; }}
              />
            </div>
            
            <div className="absolute top-4 left-4 z-10">
              <span className="font-clash font-black text-3xl text-white/20 tracking-widest">
                #{String(pokemon.id).padStart(4, '0')}
              </span>
            </div>
          </div>

          {/* CENTRO: Info */}
          <div className="w-full md:w-[40%] p-6 md:p-8 flex flex-col relative bg-gradient-to-b from-transparent to-black/20 border-b md:border-b-0 md:border-r border-white/10 shrink-0">
            
            {/* HEADER: Nombre, Tipos, Generación */}
            <div className="mb-6">
              <h2 className="font-clash font-black text-4xl md:text-5xl text-white uppercase tracking-wider mb-3 break-words">
                {pokemon.name}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                {pokemon.types.map(type => (
                  <span key={type} className={`text-xs uppercase font-bold px-3 py-1 rounded-full text-white tracking-widest ${TYPE_COLORS[type] || 'bg-gray-500'}`}>
                    {type}
                  </span>
                ))}
                {pokemon.generation && (
                  <span className="text-xs uppercase font-bold px-3 py-1 rounded-full border border-white/20 text-gray-300 tracking-widest">
                    GEN {pokemon.generation}
                  </span>
                )}
              </div>
            </div>

            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-poke-300">
                <Loader2 size={40} className="animate-spin mb-4" />
                <p className="font-clash tracking-widest uppercase text-sm">Escaneando Datos...</p>
              </div>
            ) : error ? (
              <div className="flex-1 flex items-center justify-center text-red-400 font-clash text-center">
                {error}
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2">
                
                {/* Physical Data */}
                <div className="flex gap-4">
                  <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-poke-300/20 text-poke-300 rounded-full flex items-center justify-center shrink-0">
                      <Ruler size={20} />
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Altura</p>
                      <p className="text-white font-clash text-xl">{details.height} m</p>
                    </div>
                  </div>
                  <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center shrink-0">
                      <Weight size={20} />
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Peso</p>
                      <p className="text-white font-clash text-xl">{details.weight} kg</p>
                    </div>
                  </div>
                </div>

                {/* Habilidades (Traits) */}
                <div>
                  <h3 className="font-clash text-sm text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Info size={16} /> Habilidades (Rasgos)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {details.abilities.map((ability, idx) => (
                      <span key={idx} className="bg-white/10 border border-white/20 text-white text-sm px-4 py-1.5 rounded-xl capitalize font-jakarta">
                        {ability.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats */}
                <div>
                  <h3 className="font-clash text-sm text-gray-400 uppercase tracking-widest mb-3">Estadísticas Base</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                    {details.stats.map(stat => (
                      <div key={stat.name} className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs uppercase font-bold tracking-wider">
                          <span className="text-gray-300 flex items-center gap-1.5">
                            {STAT_ICONS[stat.name] || <Activity size={14} />}
                            {stat.name.replace('special-', 'Sp. ')}
                          </span>
                          <span className="text-white">{stat.value}</span>
                        </div>
                        <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (stat.value / 255) * 100)}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full rounded-full ${STAT_COLORS[stat.name] || 'bg-poke-300'}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Descripción (Flavor Text) */}
                <div className="bg-poke-300/5 border border-poke-300/20 rounded-2xl p-5 relative overflow-hidden shrink-0 mt-auto">
                  <div className="absolute top-0 left-0 w-1 h-full bg-poke-300"></div>
                  <p className="text-gray-300 font-jakarta leading-relaxed text-sm italic">
                    "{details.description}"
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* LADO DERECHO: Movimientos */}
          <div className="w-full md:w-[35%] p-6 md:p-8 flex flex-col relative bg-black/40 shrink-0 rounded-b-3xl md:rounded-none md:rounded-r-3xl z-30">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 size={40} className="animate-spin text-poke-300" />
              </div>
            ) : error ? null : (
              <div className="flex-1 flex flex-col h-full">
                <h3 className="font-clash text-lg text-white uppercase tracking-widest mb-4 flex items-center justify-between shrink-0 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Swords size={20} className="text-poke-300" /> 
                    Ataques ({filteredMoves.length})
                  </div>
                </h3>
                
                {/* Buscador de Ataques */}
                <div className="mb-4 relative shrink-0">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={16} className="text-gray-500" />
                  </div>
                  <input
                    type="text"
                    placeholder="Buscar ataque..."
                    value={moveSearch}
                    onChange={(e) => setMoveSearch(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-poke-300 transition-colors font-jakarta placeholder-gray-500"
                  />
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                  {filteredMoves.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center font-clash mt-4">No se encontraron ataques.</p>
                  ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                      {filteredMoves.map((move, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col justify-between group hover:bg-white/10 hover:border-poke-300/30 transition-colors">
                        <span className="text-white text-xs font-bold uppercase truncate font-clash mb-2" title={move.name.replace('-', ' ')}>
                          {move.name.replace('-', ' ')}
                        </span>
                        <div className="flex justify-between items-center w-full mt-auto">
                          <span className={`text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full text-white ${TYPE_COLORS[move.type] || 'bg-gray-500'}`}>
                            {move.type}
                          </span>
                          {move.power ? (
                            <span className="text-[10px] font-bold text-gray-400 bg-black/60 px-2 py-1 rounded-md">
                              {move.power} PWR
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-gray-500 bg-black/60 px-2 py-1 rounded-md">-</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
