import React from 'react';
import { motion } from 'framer-motion';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';

const curtainVariants = {
  initial: { top: 0, height: "100vh" },
  animate: { top: "100vh", height: "0vh", transition: { duration: 0.8, ease: "easeInOut", delay: 0.2 } },
  exit: { top: 0, height: "100vh", transition: { duration: 0.8, ease: "easeInOut" } }
};

export default function PageTransition({ children }) {
  return (
    <>
      <motion.div
        className="w-full min-h-screen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.div>

      <motion.div
        className="fixed left-0 right-0 z-[150] pointer-events-none flex items-center justify-center bg-gradient-to-b from-poke-900 to-poke-800 border-b-4 border-poke-400 overflow-hidden"
        style={{ 
          backgroundImage: 'radial-gradient(rgba(248,182,237,0.15) 2px, transparent 2px)', 
          backgroundSize: '30px 30px'
        }}
        variants={curtainVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <motion.img 
          src={pokeBallImg}
          alt="Loading..."
          className="w-24 h-24 object-contain drop-shadow-[0_0_20px_rgba(248,182,237,0.8)]"
          initial={{ y: 0, scale: 1, opacity: 1 }}
          animate={{ y: 50, scale: 0, opacity: 0, transition: { duration: 0.5, ease: "easeIn" } }}
          exit={{ 
            y: [-300, 0, -40, 0], 
            scale: 1, 
            opacity: 1,
            transition: { duration: 0.8, ease: "easeOut", times: [0, 0.5, 0.75, 1] } 
          }}
        />
      </motion.div>
    </>
  );
}
