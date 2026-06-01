import React from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, Star, LogOut } from 'lucide-react';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';

export default function TopNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', label: 'Inicio', icon: Home },
    { path: '/dashboard/search', label: 'PokeSearch', icon: Search },
    { path: '/dashboard/favorites', label: 'Mi Colección', icon: Star }
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 px-8 py-6 flex items-center justify-between">
      {/* Izquierda: Logo + Nombre */}
      <div className="flex items-center gap-4">
        {/* Logo sin fondo, tamaño aumentado */}
        <div className="w-16 h-16 flex items-center justify-center">
          <img src={pokeBallImg} alt="PokeFav Logo" className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(248,182,237,0.5)]" />
        </div>
        <h1 className="font-clash text-3xl text-poke-300 tracking-wide font-black italic">PokeFav</h1>
      </div>

      {/* Centro: Navegación Glassmorphism */}
      <div className="hidden md:flex bg-poke-900/60 backdrop-blur-md border border-white/10 rounded-full px-2 py-2 relative">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`relative flex items-center justify-center gap-2 py-2 px-6 rounded-full text-sm uppercase tracking-wider font-bold transition-colors ${
                isActive ? 'text-poke-300' : 'text-gray-400 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="navIndicator"
                  className="absolute inset-0 bg-poke-300/15 rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className="relative z-10" />
              <span className="relative z-10 font-clash">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Derecha: Botón Cerrar Sesión */}
      <button 
        onClick={handleLogout}
        className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg px-4 py-2 font-clash uppercase text-sm tracking-wide font-bold transition-all hover:scale-105"
      >
        <LogOut size={20} strokeWidth={2.5} />
        <span className="hidden sm:inline">Cerrar Sesión</span>
      </button>
    </nav>
  );
}
