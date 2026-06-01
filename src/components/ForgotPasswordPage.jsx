import React, { useState, useEffect } from 'react';
import { API_URL } from '../api';
import { Link, useNavigate } from 'react-router-dom';
import Background from './Background';
import pokeBallImg from '../assets/IMG/PokeBall IMG.png';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const [resendTimer, setResendTimer] = useState(0);
  
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleSendCode = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);
      
      setStep(2);
      setResendTimer(30);
      setSuccessMsg('Código enviado exitosamente. Revisa tu correo.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendTimer > 0) return;
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_URL}/auth/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);
      
      setResendTimer(30);
      setSuccessMsg('Nuevo código reenviado con éxito.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return setError('Las contraseñas no coinciden.');
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);
      
      setSuccessMsg('Contraseña actualizada con éxito. Redirigiendo al login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <Background />
      
      <Link to="/login" className="absolute top-8 left-8 z-50 flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
        <svg className="w-6 h-6 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        <span className="font-clash font-medium tracking-wider uppercase text-sm">Volver al Login</span>
      </Link>

      <div className="w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col items-center justify-center relative z-10 h-full py-20">
        <div className="glass-card w-full max-w-md p-10 rounded-2xl flex flex-col items-center animate-reveal-up" style={{ animationFillMode: 'forwards' }}>
          
          <div className="flex items-center gap-4 mb-6">
            <img src={pokeBallImg} alt="PokeBall" className="w-16 h-16 object-contain drop-shadow-[0_0_20px_rgba(224,135,192,0.5)] animate-float-slow" />
            <h2 className="font-clash text-3xl font-bold text-white tracking-wide">Recuperación</h2>
          </div>
          
          <p className="text-gray-400 text-sm mb-8 font-jakarta text-center w-full">
            {step === 1 ? 'Ingresa tu correo para recibir un código de recuperación.' : 'Ingresa el código que enviamos a tu correo y tu nueva contraseña.'}
          </p>

          <form onSubmit={step === 1 ? handleSendCode : handleResetPassword} className="w-full flex flex-col gap-5">
            {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 p-2 rounded-lg text-sm text-center font-jakarta">{error}</div>}
            {successMsg && <div className="text-green-400 bg-green-500/10 border border-green-500/20 p-2 rounded-lg text-sm text-center font-jakarta">{successMsg}</div>}
            
            {step === 1 ? (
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
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-poke-300 uppercase tracking-widest mb-2 ml-1" htmlFor="otp">Código OTP (6 dígitos)</label>
                  <input 
                    type="text" 
                    id="otp" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0,6))}
                    required
                    className="w-full bg-poke-900/50 border border-poke-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-poke-400 focus:ring-1 focus:ring-poke-400 transition-all font-jakarta text-center tracking-[0.5em] text-xl"
                    placeholder="000000"
                  />
                  <div className="flex justify-end mt-2">
                    <button 
                      type="button" 
                      onClick={handleResendCode}
                      disabled={resendTimer > 0 || loading}
                      className="text-xs text-poke-400 hover:text-poke-300 transition-colors disabled:text-gray-500 font-jakarta"
                    >
                      {resendTimer > 0 ? `Reenviar código en ${resendTimer}s` : 'Reenviar código'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-poke-300 uppercase tracking-widest mb-2 ml-1" htmlFor="newPassword">Nueva Contraseña</label>
                  <div className="relative">
                    <input 
                      type={showNewPassword ? "text" : "password"}
                      id="newPassword" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="w-full bg-poke-900/50 border border-poke-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-poke-400 focus:ring-1 focus:ring-poke-400 transition-all font-jakarta pr-12"
                      placeholder="••••••••"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-poke-700/80 hover:text-poke-400 active:text-poke-400 transition-colors p-1"
                    >
                      {showNewPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"></path></svg>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-poke-300 uppercase tracking-widest mb-2 ml-1" htmlFor="confirmPassword">Repetir Nueva Contraseña</label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="w-full bg-poke-900/50 border border-poke-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-poke-400 focus:ring-1 focus:ring-poke-400 transition-all font-jakarta pr-12"
                      placeholder="••••••••"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-poke-700/80 hover:text-poke-400 active:text-poke-400 transition-colors p-1"
                    >
                      {showConfirmPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"></path></svg>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full mt-4 bg-gradient-to-r from-poke-400 to-poke-300 text-poke-900 font-clash font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[0_0_20px_rgba(248,182,237,0.5)] hover:-translate-y-0.5 active:scale-95'}`}
            >
              {loading ? 'Procesando...' : step === 1 ? 'Enviar Código' : 'Actualizar Contraseña'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
