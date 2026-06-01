import React, { useState, useEffect, useRef } from 'react';
import { API_URL } from '../api';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Background from './Background';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';

export default function VerifyPage() {
  const [otp, setOtp] = useState(new Array(6).fill(''));
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  useEffect(() => {
    if (!email) {
      navigate('/signup');
    }
  }, [email, navigate]);

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Focus next input
    if (element.nextSibling && element.value !== '') {
      element.nextSibling.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    // Si presiona Backspace y el input está vacío, borra el anterior y hace focus
    if (e.key === 'Backspace' && otp[index] === '' && e.target.previousSibling) {
      e.target.previousSibling.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pastedData) return;

    const newOtp = [...otp];
    pastedData.split('').forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);

    const focusIndex = Math.min(pastedData.length, 5);
    if (inputRefs.current[focusIndex]) {
      inputRefs.current[focusIndex].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setError('Por favor ingresa los 6 dígitos.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);

      setIsSuccess(true);
      localStorage.setItem('isAuthenticated', 'true');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    
    try {
      const response = await fetch(`${API_URL}/auth/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        setTimer(30);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <Background />
      
      <div className="w-full max-w-lg mx-auto px-6 relative z-10 flex flex-col items-center justify-center h-full py-20">
        <div className="glass-card w-full p-10 rounded-2xl flex flex-col items-center animate-reveal-up" style={{ animationFillMode: 'forwards' }}>
          
          <div className="flex items-center gap-4 mb-6">
            <img src={pokeBallImg} alt="PokeBall" className="w-16 h-16 object-contain drop-shadow-[0_0_20px_rgba(224,135,192,0.5)] animate-float-slow" />
            <h2 className="font-clash text-4xl font-bold text-white italic tracking-wide">PokeFav</h2>
          </div>
          
          <p className="text-gray-400 text-sm mb-2 font-jakarta text-center">Enviamos un código de 6 dígitos a:</p>
          <p className="text-poke-300 font-bold mb-8 font-jakarta text-center">{email}</p>

          {error && <div className="w-full bg-red-500/20 border border-red-500 text-red-200 text-sm p-3 rounded-lg mb-6 text-center">{error}</div>}

          <form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-8">
            <div className="flex justify-between w-full max-w-xs gap-2">
              {otp.map((data, index) => {
                return (
                  <input
                    key={index}
                    type="text"
                    maxLength="1"
                    value={data}
                    onChange={(e) => handleChange(e.target, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    onFocus={(e) => e.target.select()}
                    ref={el => inputRefs.current[index] = el}
                    className="w-12 h-14 bg-poke-900/50 border border-poke-700/50 rounded-xl text-center text-2xl text-white focus:outline-none focus:border-poke-400 focus:ring-1 focus:ring-poke-400 transition-all font-clash font-bold"
                  />
                );
              })}
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className={`w-full bg-gradient-to-r from-poke-500 to-poke-400 text-white font-clash font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[0_0_20px_rgba(248,182,237,0.5)] hover:-translate-y-0.5 active:scale-95'}`}
            >
              {loading ? 'Verificando...' : 'Verificar'}
            </button>
          </form>

          <div className="mt-8 text-sm font-jakarta text-center flex flex-col gap-2">
            <p className="text-gray-400">¿No recibiste el código?</p>
            {timer > 0 ? (
              <p className="text-gray-500">Reenviar en {timer}s</p>
            ) : (
              <button onClick={handleResend} className="text-poke-300 font-bold hover:underline transition-all underline-offset-4">Reenviar código</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
