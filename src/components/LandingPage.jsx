import React, { useRef } from 'react';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import Background from './Background';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const container = useRef(null);

  useGSAP(() => {
    // Animación de entrada de la Navbar segura para React Strict Mode
    gsap.fromTo('.gsap-nav', 
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out', delay: 0.1 }
    );

    // Animación de entrada de los elementos del Hero
    gsap.fromTo('.gsap-hero', 
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: 'power3.out', delay: 0.3 }
    );

    // Animaciones al hacer scroll para cada sección
    const sections = gsap.utils.toArray('.gsap-section');
    sections.forEach((sec) => {
      gsap.fromTo(sec, 
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    });
  }, { scope: container });

  return (
    <>
      <Background />
      <div className="min-h-screen overflow-x-hidden flex flex-col selection:bg-poke-400 selection:text-poke-900" ref={container}>

      {/* Navbar Fixed */}
      <nav className="gsap-nav fixed top-0 left-0 w-full z-50 glass-card border-x-0 border-t-0 !rounded-t-none !rounded-b-[24px] px-6 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 group cursor-pointer">
          <img 
            src={pokeBallImg} 
            alt="PokeBall Logo" 
            className="h-10 w-10 md:h-12 md:w-12 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" 
          />
          <span className="font-clash font-bold text-2xl text-white tracking-wide">PokeFav</span>
        </div>
        <ul className="hidden lg:flex items-center gap-8 text-sm font-medium text-gray-300">
          <li><a className="hover:text-poke-300 transition-colors duration-300" href="#">Inicio</a></li>
          <li><a className="hover:text-poke-300 transition-colors duration-300" href="#como-funciona">Cómo funciona</a></li>
          <li><a className="hover:text-poke-300 transition-colors duration-300" href="#caracteristicas">Características</a></li>
          <li><a className="hover:text-poke-300 transition-colors duration-300" href="#sobre-nosotros">Sobre nosotros</a></li>
        </ul>
        <div className="flex items-center gap-4">
          <Link to="/login">
            <button className="font-clash text-sm px-5 py-2.5 rounded-full border border-poke-600 text-poke-300 hover:bg-poke-700/30 hover:border-poke-400 transition-all duration-300 active:scale-95 hidden sm:block">Iniciar sesión</button>
          </Link>
          <Link to="/signup">
            <button className="font-clash text-sm px-6 py-2.5 rounded-full bg-gradient-to-r from-poke-500 to-poke-400 text-white hover:shadow-[0_0_20px_rgba(224,135,192,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:scale-95">Únete ahora</button>
          </Link>
        </div>
      </nav>

      {/* Contenido Principal */}
      <div className="flex flex-col w-full selection:bg-poke-400 selection:text-poke-900 pt-24">
        
        {/* Hero Section Container */}
        <section className="relative overflow-hidden w-full flex flex-col justify-center min-h-[90vh] px-6 md:px-12 py-12 md:py-20">
          {/* Hero Content */}
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12 w-full max-w-7xl mx-auto">
            <div className="max-w-2xl">
              <div className="flex flex-col items-center lg:items-start gap-6 mb-8 text-center lg:text-left">
                <h1 className="gsap-hero font-clash font-bold text-5xl md:text-6xl lg:text-7xl leading-[1.1] text-white drop-shadow-lg w-full">
                  Tus pokemones y su informacion<br /><span className="text-poke-300">al alcance de tu mano</span>
                </h1>
              </div>
              <p className="gsap-hero text-gray-400 text-lg md:text-xl mb-12 max-w-lg leading-relaxed font-jakarta text-center lg:text-left mx-auto lg:mx-0">
                El dashboard de pixel perfecto definitivo para rastrear tu colección.
                Únete a la comunidad de entrenadores más de élite.
              </p>
              <div className="gsap-hero flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6">
                <Link to="/signup" className="w-full sm:w-auto">
                  <button className="font-clash w-full px-10 py-4 rounded-xl bg-gradient-to-r from-poke-400 to-poke-300 text-poke-900 font-bold text-lg hover:shadow-[0_0_30px_rgba(248,182,237,0.6)] transition-all duration-300 transform hover:-translate-y-1 active:scale-95">
                    Únete ahora
                  </button>
                </Link>
                <Link to="/login" className="w-full sm:w-auto">
                  <button className="font-clash w-full px-10 py-4 rounded-xl border-2 border-poke-600 text-white font-semibold text-lg hover:bg-poke-800/50 hover:border-poke-400 transition-all duration-300 active:scale-95">
                    Iniciar sesión
                  </button>
                </Link>
              </div>
            </div>
            
            {/* Hero Image */}
            <div className="flex-shrink-0 gsap-hero">
              <img 
                alt="PokeBall" 
                className="object-contain animate-title-float w-[18rem] h-[18rem] sm:w-[24rem] sm:h-[24rem] lg:w-[36rem] lg:h-[36rem] drop-shadow-[0_0_50px_rgba(248,182,237,0.2)]" 
                src={pokeBallImg} 
              />
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="gsap-section relative w-full px-6 md:px-12 py-20 md:py-32" id="como-funciona">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-clash font-bold text-3xl md:text-5xl mb-16 md:mb-24 text-white text-center">Cómo Funciona</h2>
            <div className="relative">
              <div className="absolute top-1/2 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-poke-600 to-transparent -translate-y-1/2 hidden lg:block z-0 opacity-50"></div>
              <div className="flex flex-col lg:flex-row justify-between gap-8 md:gap-12 relative z-10">
                <div className="glass-card bg-poke-800/40 rounded-2xl p-8 md:p-12 w-full lg:w-1/3 transform lg:-translate-y-4 hover:-translate-y-6 transition-all duration-500 group">
                  <span className="font-clash text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-poke-300 to-poke-600 mb-6 block group-hover:scale-110 transition-transform origin-left">1</span>
                  <h3 className="font-clash font-semibold text-2xl mb-4 text-white group-hover:text-poke-300 transition-colors">Crear Cuenta</h3>
                  <p className="text-gray-400 leading-relaxed text-lg">Regístrate y obtén tu ID de entrenador para comenzar tu viaje.</p>
                </div>
                <div className="glass-card bg-poke-800/40 rounded-2xl p-8 md:p-12 w-full lg:w-1/3 transform lg:translate-y-8 hover:translate-y-6 transition-all duration-500 group">
                  <span className="font-clash text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-poke-300 to-poke-600 mb-6 block group-hover:scale-110 transition-transform origin-left">2</span>
                  <h3 className="font-clash font-semibold text-2xl mb-4 text-white group-hover:text-poke-300 transition-colors">Encontrar Favoritos</h3>
                  <p className="text-gray-400 leading-relaxed text-lg">Busca en la base de datos global para localizar hallazgos raros.</p>
                </div>
                <div className="glass-card bg-poke-800/40 rounded-2xl p-8 md:p-12 w-full lg:w-1/3 transform lg:translate-y-20 hover:translate-y-16 transition-all duration-500 group">
                  <span className="font-clash text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-poke-300 to-poke-600 mb-6 block group-hover:scale-110 transition-transform origin-left">3</span>
                  <h3 className="font-clash font-semibold text-2xl mb-4 text-white group-hover:text-poke-300 transition-colors">Construir Colección</h3>
                  <p className="text-gray-400 leading-relaxed text-lg">Añádelos a tu carpeta digital de pixel perfecto.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="gsap-section relative w-full px-6 md:px-12 py-20 md:py-32" id="caracteristicas">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-clash font-bold text-3xl md:text-5xl mb-16 text-white text-center">Características</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              <div className="md:col-span-2 lg:col-span-2 glass-card bg-poke-800/20 rounded-[24px] p-8 md:p-12 flex flex-col justify-center hover:bg-poke-800/40 transition-all duration-500 group hover:-translate-y-2">
                <div className="w-16 h-16 md:w-20 md:h-20 mb-8 text-poke-400 bg-poke-900/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 group-hover:shadow-[0_0_30px_rgba(224,135,192,0.3)]">
                  <svg fill="none" height="40" stroke="currentColor" strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" viewBox="0 0 24 24" width="40" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="8"></circle><line x1="21" x2="16.65" y1="21" y2="16.65"></line></svg>
                </div>
                <h3 className="font-clash font-semibold text-3xl md:text-4xl mb-6 text-white group-hover:text-poke-300 transition-colors">Búsqueda Avanzada</h3>
                <p className="text-gray-400 text-lg md:text-xl leading-relaxed font-jakarta max-w-2xl">
                  Consulta al instante miles de registros utilizando nuestra base de datos indexada por píxeles ultrarrápida. Encuentra exactamente lo que necesitas en milisegundos.
                </p>
              </div>
              <div className="glass-card bg-poke-800/20 rounded-[24px] p-8 md:p-10 hover:bg-poke-800/40 transition-all duration-500 group hover:-translate-y-2">
                <div className="w-14 h-14 mb-6 text-poke-400 bg-poke-900/50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                  <svg fill="none" height="28" stroke="currentColor" strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" viewBox="0 0 24 24" width="28" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="8"></circle><line x1="21" x2="16.65" y1="21" y2="16.65"></line></svg>
                </div>
                <h3 className="font-clash font-semibold text-2xl mb-4 text-white group-hover:text-poke-300 transition-colors">Encontrar Favoritos</h3>
                <p className="text-gray-400 text-base md:text-lg leading-relaxed font-jakarta">
                  Busca en la base de datos global para localizar hallazgos raros.
                </p>
              </div>
              <div className="glass-card bg-poke-800/20 rounded-[24px] p-8 md:p-10 hover:bg-poke-800/40 transition-all duration-500 group hover:-translate-y-2">
                <div className="w-14 h-14 mb-6 text-poke-400 bg-poke-900/50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                  <svg fill="none" height="28" stroke="currentColor" strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" viewBox="0 0 24 24" width="28" xmlns="http://www.w3.org/2000/svg"><line x1="4" x2="4" y1="21" y2="14"></line><line x1="4" x2="4" y1="10" y2="3"></line><line x1="12" x2="12" y1="21" y2="12"></line><line x1="12" x2="12" y1="8" y2="3"></line><line x1="20" x2="20" y1="21" y2="16"></line><line x1="20" x2="20" y1="12" y2="3"></line><line x1="1" x2="7" y1="14" y2="14"></line><line x1="9" x2="15" y1="8" y2="8"></line><line x1="17" x2="23" y1="16" y2="16"></line></svg>
                </div>
                <h3 className="font-clash font-semibold text-2xl mb-4 text-white group-hover:text-poke-300 transition-colors">Filtros Granulares</h3>
                <p className="text-gray-400 text-base md:text-lg font-jakarta">Ordena por tipo, rareza y generación con precisión experta.</p>
              </div>
              <div className="glass-card bg-poke-800/20 rounded-[24px] p-8 md:p-10 hover:bg-poke-800/40 transition-all duration-500 group hover:-translate-y-2">
                <div className="w-14 h-14 mb-6 text-poke-400 bg-poke-900/50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                  <svg fill="none" height="28" stroke="currentColor" strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" viewBox="0 0 24 24" width="28" xmlns="http://www.w3.org/2000/svg"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                </div>
                <h3 className="font-clash font-semibold text-2xl mb-4 text-white group-hover:text-poke-300 transition-colors">Bóveda de Favoritos</h3>
                <p className="text-gray-400 text-base md:text-lg font-jakarta">Almacena de forma segura tus mejores selecciones y accede en cualquier lugar.</p>
              </div>
              <div className="md:col-span-2 lg:col-span-1 glass-card bg-poke-800/20 rounded-[24px] p-8 md:p-10 hover:bg-poke-800/40 transition-all duration-500 group hover:-translate-y-2 flex flex-col justify-center items-center text-center">
                <div className="w-16 h-16 mb-6 text-poke-400 bg-poke-900/50 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500 animate-pulse-glow">
                  <span className="font-clash text-4xl font-bold">+</span>
                </div>
                <h3 className="font-clash font-semibold text-2xl mb-3 text-white group-hover:text-poke-300 transition-colors">¡Y mucho más!</h3>
                <p className="text-gray-400 text-base font-jakarta">Descubre todas las herramientas.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="gsap-section relative w-full px-6 md:px-12 py-20 md:py-32 flex flex-col justify-between" id="sobre-nosotros">
          <div className="flex flex-col md:flex-row gap-12 md:gap-20 items-center max-w-6xl mx-auto">
            <div className="w-64 h-64 md:w-80 md:h-80 glass-card bg-poke-800/30 rounded-[2rem] flex items-center justify-center flex-shrink-0 group hover:border-poke-400 transition-all duration-500 hover:shadow-[0_0_50px_rgba(224,135,192,0.2)] cursor-pointer">
              <svg className="w-32 h-32 md:w-40 md:h-40 group-hover:scale-110 group-hover:drop-shadow-[0_0_20px_rgba(224,135,192,0.6)] transition-all duration-500" fill="none" stroke="#e087c0" strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><line x1="6" x2="10" y1="12" y2="12"></line><line x1="8" x2="8" y1="10" y2="14"></line><line x1="15" x2="15.01" y1="13" y2="13"></line><line x1="18" x2="18.01" y1="11" y2="11"></line><rect height="12" rx="2" width="20" x="2" y="6"></rect></svg>
            </div>
            <div className="text-center md:text-left">
              <h2 className="font-clash font-bold text-4xl md:text-5xl mb-8 text-white">Resumen de Misión</h2>
              <div className="space-y-6 text-gray-400 text-lg md:text-xl leading-relaxed font-jakarta">
                <p>PokeFav fue construido por entrenadores, para entrenadores. Reconocimos la necesidad de una plataforma de alto contraste verdaderamente minimalista para catalogar colecciones sin el desorden.</p>
                <p>Nuestra estética de arte de píxeles rinde homenaje a las raíces del viaje mientras aprovecha la tecnología web moderna y ultrarrápida.</p>
                <p className="font-clash font-bold text-transparent bg-clip-text bg-gradient-to-r from-poke-300 to-poke-400 text-2xl md:text-3xl mt-8 md:mt-12 inline-block border-b-2 border-poke-500/30 pb-3">Mantenlo simple. Mantenlo en píxel.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Mejorado */}
        <footer className="relative w-full bg-black/40 backdrop-blur-md border-t border-poke-700/50 mt-10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center py-12 px-6 gap-8">
            <div className="flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-3">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDMqQThAHaw4yEmUty8UNxzxarg26HpeWNfCIUtF4fK3gFKPWLV-vrystZvUgk3ozAgCrULEkS5lVPN2PDVjentnfGc43PvLfXsZhGWf_hA-wvSWt2D_xizY1oGqT1V_9gTHS5sTIUXCC4WNU9V_MyHiIRaBrVn4l9HhFolRmeroduWy7P-6CKGGf9TWBGe9NToKg_B62ssCKR7qTy5YdvRmR4HFbZmO7YMvS2FCPJINfvYCiwHadk7N4Pus8DWmi586a8rCdSWpDJa" 
                  alt="Star Logo" 
                  className="h-8 w-8 object-contain" 
                />
                <span className="font-clash font-bold text-xl text-white tracking-wide">PokeFav</span>
              </div>
              <p className="text-sm text-gray-500 font-clash uppercase tracking-wider">
                © 2026 POKEFAV. PIXEL PERFECT COLLECTING.
              </p>
            </div>
            <div className="flex gap-6 md:gap-10 font-semibold flex-wrap justify-center text-xs md:text-sm text-gray-400 font-clash uppercase tracking-wider">
              <a className="hover:text-poke-300 transition-colors duration-300" href="#">POLÍTICA DE PRIVACIDAD</a>
              <a className="hover:text-poke-300 transition-colors duration-300" href="#">TÉRMINOS DE SERVICIO</a>
              <a className="hover:text-poke-300 transition-colors duration-300" href="#">SOPORTE</a>
            </div>
          </div>
        </footer>

      </div>
    </div>
    </>
  );
}
