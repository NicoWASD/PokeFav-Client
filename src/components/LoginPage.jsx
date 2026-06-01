import React, { useState } from 'react';
import { API_URL } from '../api';
import { Link, useNavigate } from 'react-router-dom';
import Background from './Background';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);
      
      localStorage.setItem('isAuthenticated', 'true');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <Background />
      
      {/* Botón Volver */}
      <Link to="/" className="absolute top-8 left-8 z-50 flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
        <svg className="w-6 h-6 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        <span className="font-clash font-medium tracking-wider uppercase text-sm">Volver</span>
      </Link>

      <div className="w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10 h-full py-20">
        
        {/* Imagen Gigante (Estrella para Log In) */}
        <div className="hidden lg:flex w-1/2 justify-center items-center">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDMqQThAHaw4yEmUty8UNxzxarg26HpeWNfCIUtF4fK3gFKPWLV-vrystZvUgk3ozAgCrULEkS5lVPN2PDVjentnfGc43PvLfXsZhGWf_hA-wvSWt2D_xizY1oGqT1V_9gTHS5sTIUXCC4WNU9V_MyHiIRaBrVn4l9HhFolRmeroduWy7P-6CKGGf9TWBGe9NToKg_B62ssCKR7qTy5YdvRmR4HFbZmO7YMvS2FCPJINfvYCiwHadk7N4Pus8DWmi586a8rCdSWpDJa" 
            alt="Star Logo" 
            className="w-[24rem] h-[24rem] lg:w-[36rem] lg:h-[36rem] object-contain animate-title-float drop-shadow-[0_0_50px_rgba(248,182,237,0.2)]" 
          />
        </div>

        {/* Formulario Derecha */}
        <div className="w-full lg:w-1/2 flex justify-end">
          <div className="glass-card w-full max-w-md p-10 rounded-2xl flex flex-col items-center animate-reveal-up" style={{ animationFillMode: 'forwards' }}>
            
            <div className="flex items-center gap-4 mb-8">
              <img src={pokeBallImg} alt="PokeBall" className="w-16 h-16 object-contain drop-shadow-[0_0_20px_rgba(224,135,192,0.5)] animate-float-slow" />
              <h2 className="font-clash text-4xl font-bold text-white italic tracking-wide">PokeFav</h2>
            </div>
            
            <p className="text-gray-400 text-sm mb-8 font-jakarta text-center w-full">Bienvenido de nuevo, ingresa tus credenciales</p>

            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
              {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 p-2 rounded-lg text-sm text-center font-jakarta">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-poke-300 uppercase tracking-widest mb-2 ml-1" htmlFor="email">Correo Electrónico</label>
                <input 
                  type="email" 
                  id="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-poke-900/50 border border-poke-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-poke-400 focus:ring-1 focus:ring-poke-400 transition-all font-jakarta"
                  placeholder="entrenador@ejemplo.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-poke-300 uppercase tracking-widest mb-2 ml-1" htmlFor="password">Contraseña</label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"}
                    id="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-poke-900/50 border border-poke-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-poke-400 focus:ring-1 focus:ring-poke-400 transition-all font-jakarta pr-12"
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-poke-700/80 hover:text-poke-400 active:text-poke-400 transition-colors p-1"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"></path></svg>
                    )}
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center text-sm font-jakarta px-1">
                <label className="flex items-center gap-2 cursor-pointer text-gray-400 hover:text-white transition-colors">
                  <input 
                    type="checkbox" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-poke-600 text-poke-400 bg-poke-900/50 focus:ring-poke-400" 
                  />
                  <span>Recordarme</span>
                </label>
                <Link to="/forgot-password" className="text-poke-400 hover:text-poke-300 transition-colors">¿Olvidaste la clave?</Link>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className={`w-full mt-4 bg-gradient-to-r from-poke-400 to-poke-300 text-poke-900 font-clash font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[0_0_20px_rgba(248,182,237,0.5)] hover:-translate-y-0.5 active:scale-95'}`}
              >
                {loading ? 'Iniciando...' : 'Iniciar Sesión'}
              </button>
            </form>

            <p className="mt-8 text-sm text-gray-400 font-jakarta">
              ¿No tienes una cuenta? <Link to="/signup" className="text-poke-300 font-bold hover:underline underline-offset-4 transition-all">Regístrate aquí</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
