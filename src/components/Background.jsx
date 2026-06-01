import React from 'react';

const SCATTERED_PIXELS = Array.from({ length: 50 }).map((_, i) => {
  const floats = ['animate-float-slow', 'animate-float-medium', 'animate-float-fast'];
  return {
    id: i,
    size: Math.random() > 0.5 ? 'w-2 h-2 md:w-3 md:h-3' : (Math.random() > 0.5 ? 'w-3 h-3 md:w-4 md:h-4' : 'w-4 h-4 md:w-5 md:h-5'),
    color: ['bg-poke-300', 'bg-poke-400', 'bg-poke-500'][Math.floor(Math.random() * 3)],
    top: Math.random() * 100 + '%',
    left: Math.random() * 100 + '%',
    delay: Math.random() * 4 + 's',
    floatClass: floats[Math.floor(Math.random() * floats.length)]
  };
});

export default function Background() {
  return (
    <div className="fixed inset-0 z-[-1] pixel-grid bg-poke-900 overflow-hidden">
        {/* Luces de fondo */}
        <div className="absolute top-0 right-0 w-[300px] h-[300px] md:w-[600px] md:h-[600px] bg-poke-600/10 rounded-full blur-[80px] md:blur-[120px] -translate-y-1/2 translate-x-1/4 animate-pulse-glow"></div>
        <div className="absolute bottom-0 left-0 w-[250px] h-[250px] md:w-[500px] md:h-[500px] bg-poke-400/5 rounded-full blur-[60px] md:blur-[100px] translate-y-1/3 -translate-x-1/4 animate-pulse-glow" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-poke-500/5 rounded-full blur-[100px] -translate-y-1/2 -translate-x-1/2 animate-pulse-glow" style={{ animationDelay: '1s' }}></div>
        
        {/* Píxeles esparcidos con movimiento doble */}
        {SCATTERED_PIXELS.map((p) => (
          <div 
            key={p.id} 
            className={`absolute ${p.floatClass}`}
            style={{ top: p.top, left: p.left, animationDelay: p.delay }}
          >
            <div 
              className={`${p.size} ${p.color} animate-pulse shadow-[0_0_15px_rgba(224,135,192,0.4)] opacity-70 rounded-sm`} 
              style={{ animationDelay: p.delay }}
            ></div>
          </div>
        ))}
      </div>
  );
}
