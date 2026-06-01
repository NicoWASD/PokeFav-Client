import React from 'react';
import { motion } from 'framer-motion';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';
import Background from './Background';

export default function InitialLoader() {
  return (
    <motion.div 
      className="fixed inset-0 z-[200] bg-transparent overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(20px)" }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    >
      {/* Fondo de pixeles animados de la Landing */}
      <div className="absolute inset-0 z-0">
        <Background />
      </div>

      {/* Contenedor del líquido subiendo */}
      <motion.div
        className="absolute bottom-0 left-0 w-full bg-gradient-to-b from-[#f8b6ed] to-[#c52c80] z-10"
        initial={{ height: "0vh" }}
        animate={{ height: "120vh" }}
        transition={{ duration: 3.5, ease: "easeInOut" }}
      >
        {/* Ola Trasera (Ondas súper onduladas) */}
        <motion.div 
          className="absolute -top-[115px] left-0 flex w-[200vw] h-[120px] text-[#c52c80]"
          animate={{ x: ["-100vw", "0vw"] }}
          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        >
          {/* Primer bloque de ola */}
          <svg className="w-[100vw] h-full" preserveAspectRatio="none" viewBox="0 0 1440 320" fill="currentColor">
            <path d="M0,160 C100,40 200,320 360,160 C520,40 600,280 720,160 C840,80 960,280 1080,160 C1200,40 1320,280 1440,160 L1440,320 L0,320 Z" stroke="currentColor" strokeWidth="2"></path>
          </svg>
          {/* Segundo bloque para crear el bucle infinito perfecto */}
          <svg className="w-[100vw] h-full" preserveAspectRatio="none" viewBox="0 0 1440 320" fill="currentColor">
            <path d="M0,160 C100,40 200,320 360,160 C520,40 600,280 720,160 C840,80 960,280 1080,160 C1200,40 1320,280 1440,160 L1440,320 L0,320 Z" stroke="currentColor" strokeWidth="2"></path>
          </svg>
        </motion.div>

        {/* Ola Delantera (Más pronunciada y caótica) */}
        <motion.div 
          className="absolute -top-[95px] left-0 flex w-[200vw] h-[100px] text-[#f8b6ed]"
          animate={{ x: ["0vw", "-100vw"] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
        >
          <svg className="w-[100vw] h-full" preserveAspectRatio="none" viewBox="0 0 1440 320" fill="currentColor">
            <path d="M0,160 C120,280 240,40 360,160 C480,320 600,280 720,160 C840,40 960,40 1080,160 C1200,280 1320,40 1440,160 L1440,320 L0,320 Z" stroke="currentColor" strokeWidth="2"></path>
          </svg>
          <svg className="w-[100vw] h-full" preserveAspectRatio="none" viewBox="0 0 1440 320" fill="currentColor">
            <path d="M0,160 C120,280 240,40 360,160 C480,320 600,280 720,160 C840,40 960,40 1080,160 C1200,280 1320,40 1440,160 L1440,320 L0,320 Z" stroke="currentColor" strokeWidth="2"></path>
          </svg>
        </motion.div>

        {/* Pokebola Flotante - Ahora anclada a la superficie del líquido */}
        {/* Al ser hija del div del líquido, sube naturalmente desde abajo junto con él */}
        <div className="absolute -top-[120px] left-1/2 -translate-x-1/2 flex items-center justify-center z-10 pointer-events-none">
          <motion.div
            animate={{ 
              rotate: [-15, 10, -5, 15, -15], 
              y: [-5, 10, -5] // Un pequeño bote adicional simulando flotabilidad
            }}
            transition={{ 
              rotate: { repeat: Infinity, duration: 3, ease: "easeInOut" },
              y: { repeat: Infinity, duration: 1.5, ease: "easeInOut" }
            }}
          >
            <motion.img 
              src={pokeBallImg} 
              alt="PokeBall" 
              className="w-40 h-40 md:w-56 md:h-56 object-contain drop-shadow-[0_0_40px_rgba(248,182,237,0.8)]"
            />
          </motion.div>
        </div>
      </motion.div>

    </motion.div>
  );
}
