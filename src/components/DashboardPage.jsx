import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Heart } from 'lucide-react';
import Background from './Background';
import TopNav from './TopNav';
import PokeSearch from './PokeSearch';
import Favorites from './Favorites';

export default function DashboardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/dashboard';
  const randomGlows = useMemo(() => {
    const glows = [];
    const colors = ['bg-poke-300', 'bg-poke-400', 'bg-pink-400', 'bg-purple-400'];
    
    for (let i = 0; i < 15; i++) {
      const size = Math.floor(Math.random() * 150) + 100; // 100px a 250px
      const color = colors[Math.floor(Math.random() * colors.length)];
      const startX = Math.floor(Math.random() * 100); // 0 a 100%
      const startY = Math.floor(Math.random() * 100);
      const duration = Math.random() * 4 + 3; // 3s a 7s
      const delay = Math.random() * 10;
      const repeatDelay = Math.random() * 5 + 2; // Espera entre destellos
      
      glows.push({ id: i, size, color, startX, startY, duration, delay, repeatDelay });
    }
    return glows;
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col font-jakarta text-white">
      {/* Fondo exacto de la Landing Page */}
      <Background />

      {/* Destellos de Glow Suave Aleatorios */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {randomGlows.map((glow) => (
          <motion.div
            key={glow.id}
            className={`absolute rounded-full ${glow.color} blur-[60px] mix-blend-screen`}
            style={{ 
              width: glow.size, 
              height: glow.size,
              left: `${glow.startX}%`,
              top: `${glow.startY}%`,
              transform: 'translate(-50%, -50%)'
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 0.4, 0], scale: [0.5, 1.2, 0.8] }}
            transition={{ 
              duration: glow.duration, 
              delay: glow.delay,
              repeat: Infinity,
              repeatDelay: glow.repeatDelay,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Navbar Superior */}
      <TopNav />

      {/* Contenido Principal (Stitch Layout) - Se oculta si no estamos en 'Inicio' para dejar solo el fondo animado */}
      {isHome && (
        <motion.main 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex-1 relative z-10 flex flex-col justify-center items-center px-8 md:px-16 pb-8 md:pb-16 pt-24 md:pt-32 w-full max-w-7xl mx-auto"
        >
          
          {/* Hero Section */}
          <header className="mb-16 text-center max-w-4xl mx-auto flex flex-col items-center">
            <h2 className="font-black text-white font-clash tracking-wider uppercase text-5xl md:text-7xl mb-6 leading-tight" style={{ textShadow: '0 0 40px rgba(248, 182, 237, 0.25)' }}>
              TU COLECCIÓN <br className="hidden md:block"/> <span className="text-poke-300">DEFINITIVA</span>
            </h2>
            <p className="text-gray-300 text-lg md:text-xl font-medium tracking-wide max-w-2xl mx-auto opacity-90">
              Gestiona, explora y domina el mundo Pokémon con la herramienta de seguimiento más avanzada para entrenadores de élite.
            </p>
          </header>

          {/* Action Focus Area */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto w-full px-4">
            
            {/* Explore PokeSearch */}
            <div 
              onClick={() => navigate('/dashboard/search')}
              className="p-10 rounded-2xl flex flex-col justify-between hover:border-poke-300/60 transition-all duration-300 group cursor-pointer hover:-translate-y-2 bg-gradient-to-br from-poke-300/10 to-transparent border-poke-300/30 border-2 backdrop-blur-md shadow-lg shadow-poke-300/5"
            >
              <div>
                <div className="w-14 h-14 bg-poke-300/20 rounded-xl flex items-center justify-center mb-6 border border-poke-300/30">
                  <Compass size={28} className="text-poke-300" strokeWidth={2.5} />
                </div>
                <h3 className="text-3xl font-black text-white mb-3 uppercase italic tracking-wide font-clash">Explorar PokeSearch</h3>
                <p className="text-gray-400 text-lg leading-relaxed max-w-xs">Descubre nuevos Pokémon y completa tu Pokédex regional hoy mismo.</p>
              </div>
              <div className="mt-12 flex items-center text-poke-300 font-bold gap-3 uppercase tracking-widest text-sm font-clash">
                <span>Ir ahora</span>
                <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" strokeWidth={2.5} />
              </div>
            </div>

            {/* My Favorites */}
            <div 
              onClick={() => navigate('/dashboard/favorites')}
              className="p-10 rounded-2xl flex flex-col justify-between hover:border-purple-500/60 transition-all duration-300 group cursor-pointer hover:-translate-y-2 bg-gradient-to-br from-purple-500/10 to-transparent border-purple-500/30 border-2 backdrop-blur-md shadow-lg shadow-purple-500/5"
            >
              <div>
                <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6 border border-purple-500/30">
                  <Heart size={28} className="text-purple-400" strokeWidth={2.5} />
                </div>
                <h3 className="text-3xl font-black text-white mb-3 uppercase italic tracking-wide font-clash">Mi Colección</h3>
                <p className="text-gray-400 text-lg leading-relaxed max-w-xs">Gestiona tu equipo de élite y revisa sus estadísticas avanzadas.</p>
              </div>
              <div className="mt-12 flex items-center text-purple-400 font-bold gap-3 uppercase tracking-widest text-sm font-clash">
                <span>Ver equipo</span>
                <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" strokeWidth={2.5} />
              </div>
            </div>

          </section>
        </motion.main>
      )}

      {/* Pantalla de PokeSearch */}
      {location.pathname === '/dashboard/search' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex-1 relative z-10 w-full max-w-[1600px] mx-auto pt-24 px-8 pb-8 h-full flex flex-col"
        >
          <PokeSearch />
        </motion.div>
      )}

      {/* Pantalla de Favoritos */}
      {location.pathname === '/dashboard/favorites' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex-1 relative z-10 w-full max-w-[1600px] mx-auto pt-24 px-8 pb-8 h-full flex flex-col"
        >
          <Favorites />
        </motion.div>
      )}
    </div>
  );
}
