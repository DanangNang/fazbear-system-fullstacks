import React, { useState } from 'react';
import {
  KeyRound,
  User,
  AlertTriangle,
  Lock,
  CheckCircle2,
  UserPlus,
  LogIn,
} from 'lucide-react';

const AUTH_API = 'http://localhost:3000/auth';

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('LOGIN'); // 'LOGIN' | 'REGISTER'
  const [username, setUsername] = useState('');
  const [guardName, setGuardName] = useState('');
  const [password, setPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage('');
    setSuccessMessage('');

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Security ID / Username dan Password wajib diisi.');
      return;
    }

    if (mode === 'REGISTER' && password.length < 6) {
      setErrorMessage('Password minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === 'REGISTER') {
        const regRes = await fetch(`${AUTH_API}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: username.trim(),
            guardName: guardName.trim() || username.trim(),
            password,
          }),
        });

        const regData = await regRes.json();
        if (!regRes.ok) {
          const msg = Array.isArray(regData.message)
            ? regData.message.join(' | ')
            : regData.message || 'Registrasi gagal.';
          setErrorMessage(msg);
          setIsSubmitting(false);
          return;
        }

        setSuccessMessage('Registrasi berhasil! Silakan masuk dengan akun baru Anda.');
        setMode('LOGIN');
        setPassword('');
        setIsSubmitting(false);
        return;
      }

      // MODE LOGIN
      const loginRes = await fetch(`${AUTH_API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        const msg = Array.isArray(loginData.message)
          ? loginData.message.join(' | ')
          : loginData.message || 'Login ditolak.';
        setErrorMessage(
          loginRes.status === 429
            ? 'Terlalu banyak percobaan login (429 Too Many Requests). Coba lagi dalam 1 menit.'
            : msg
        );
        setIsSubmitting(false);
        return;
      }

      localStorage.setItem('fazbear_token', loginData.accessToken);
      localStorage.setItem('fazbear_user', JSON.stringify(loginData.user));

      setTimeout(() => {
        onLogin({
          name: loginData.user.guardName,
          id: loginData.user.username.toUpperCase(),
          token: loginData.accessToken,
        });
      }, 300);
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server Backend NestJS (port 3000).');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-4 relative overflow-hidden select-none ${isSubmitting ? 'animate-login-exit' : ''
        }`}
    >
      {/* Grid & Ambient Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(#222222_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />
      <div className="absolute w-[500px] h-[500px] bg-[#EA580C]/8 rounded-full blur-[120px] pointer-events-none -top-24 -left-24 animate-pulse" />
      <div className="absolute w-[400px] h-[400px] bg-[#EA580C]/5 rounded-full blur-[100px] pointer-events-none -bottom-20 -right-20" />
      <div className="crt-overlay absolute inset-0 pointer-events-none" />

      {/* Top system terminal bar */}
      <div className="w-full max-w-md mb-4 flex items-center justify-between text-xs text-[#A3A3A3] font-mono border-b border-[#2E2E2E] pb-2 animate-login-enter">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#EA580C] animate-pulse inline-block shadow-[0_0_8px_#EA580C]" />
          SEC_TERMINAL_07 // JWT_AUTH
        </span>
        <span className="text-[#FB923C]/90">PROTOCOL 1987-REV4</span>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md bg-[#141414] border border-[#2E2E2E] hover:border-[#EA580C]/40 rounded-xl shadow-2xl p-6 sm:p-8 relative z-10 transition-colors animate-login-enter">
        {/* Header */}
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-[#1F1F1F] border border-[#2E2E2E] text-[#EA580C] mb-3 relative group shadow-inner">
            <svg
              className="w-10 h-10"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Fazbear Archives Logo"
              role="img"
            >
              <path
                d="M32 4L12 12V28C12 43.5 20.5 53 32 58C43.5 53 52 43.5 52 28V12L32 4Z"
                stroke="#EA580C"
                strokeWidth="2.5"
                fill="#0A0A0A"
              />
              <circle cx="21" cy="22" r="5" fill="#EA580C" />
              <circle cx="43" cy="22" r="5" fill="#EA580C" />
              <circle cx="21" cy="22" r="2.5" fill="#141414" />
              <circle cx="43" cy="22" r="2.5" fill="#141414" />
              <path
                d="M20 29C20 22.3726 25.3726 17 32 17C38.6274 17 44 22.3726 44 29C44 35.6274 38.6274 41 32 41C25.3726 41 20 35.6274 20 29Z"
                fill="#1F1F1F"
                stroke="#EA580C"
                strokeWidth="1.5"
              />
              <rect x="25" y="10" width="14" height="10" rx="1.5" fill="#0A0A0A" stroke="#F5F5F5" strokeWidth="1" />
              <line x1="21" y1="20" x2="43" y2="20" stroke="#F5F5F5" strokeWidth="2" strokeLinecap="round" />
              <rect x="25" y="17" width="14" height="2" fill="#EA580C" />
              <ellipse cx="32" cy="33" rx="6" ry="4" fill="#141414" />
              <polygon points="32,30 30,32 34,32" fill="#EA580C" />
              <circle cx="27" cy="27" r="1.5" fill="#FB923C" />
              <circle cx="37" cy="27" r="1.5" fill="#FB923C" />
            </svg>
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#EA580C] rounded-full border-2 border-[#141414] shadow-[0_0_6px_#EA580C] animate-pulse" />
          </div>

          <h1 className="text-2xl font-bold tracking-wider text-[#F5F5F5] uppercase font-['Chakra_Petch',sans-serif]">
            Fazbear Archives
          </h1>
          <p className="text-xs font-mono uppercase tracking-widest text-[#EA580C] mt-0.5 font-semibold">
            Security Management System
          </p>
        </div>

        {/* Mode Switcher: LOGIN vs REGISTER */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] mb-5 font-mono text-xs">
          <button
            type="button"
            onClick={() => {
              setMode('LOGIN');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`py-2 rounded-md flex items-center justify-center gap-1.5 font-semibold uppercase cursor-pointer transition-colors ${mode === 'LOGIN'
                ? 'bg-[#EA580C] text-white'
                : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
              }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('REGISTER');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`py-2 rounded-md flex items-center justify-center gap-1.5 font-semibold uppercase cursor-pointer transition-colors ${mode === 'REGISTER'
                ? 'bg-[#EA580C] text-white'
                : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
              }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register</span>
          </button>
        </div>

        {/* Error & Success Banners */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-[#EA580C]/15 border border-[#EA580C] flex items-start gap-2.5 text-xs text-[#F5F5F5] animate-modal-pop"
          >
            <AlertTriangle className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#EA580C] block uppercase tracking-wider">
                Access Denied
              </span>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/70 flex items-start gap-2.5 text-xs text-emerald-200 animate-modal-pop"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-400 block uppercase tracking-wider">
                Authorized
              </span>
              <span>{successMessage}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {mode === 'REGISTER' && (
            <div>
              <label
                htmlFor="guard-name-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5 font-mono"
              >
                Guard Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A3A3A3]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="guard-name-input"
                  type="text"
                  value={guardName}
                  onChange={(e) => setGuardName(e.target.value)}
                  placeholder="Contoh: Michael Afton"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#1F1F1F] border border-[#2E2E2E] rounded-lg text-sm text-[#F5F5F5] placeholder-[#A3A3A3]/60 focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  autoComplete="off"
                />
              </div>
            </div>
          )}

          {/* Security ID / Username */}
          <div>
            <label
              htmlFor="security-id-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5 font-mono"
            >
              Security ID / Username <span className="text-[#EA580C]">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A3A3A3]">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                id="security-id-input"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="Contoh: FAZ-8701 atau mike"
                className="w-full pl-10 pr-4 py-2.5 bg-[#1F1F1F] border border-[#2E2E2E] rounded-lg text-sm text-[#F5F5F5] font-mono placeholder-[#A3A3A3]/60 focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5 font-mono"
            >
              Security Password <span className="text-[#EA580C]">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A3A3A3]">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="password-input"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-4 py-2.5 bg-[#1F1F1F] border border-[#2E2E2E] rounded-lg text-sm text-[#F5F5F5] placeholder-[#A3A3A3]/60 focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 px-4 bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] text-[#F5F5F5] font-bold text-sm uppercase tracking-wider rounded-lg transition-all duration-200 flex items-center justify-center gap-2 border border-[#EA580C] shadow-lg shadow-[#EA580C]/25 cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed"
          >
            <Lock className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
            <span>
              {isSubmitting
                ? 'Verifying JWT Auth...'
                : mode === 'LOGIN'
                  ? 'Access System'
                  : 'Register Guard'}
            </span>
          </button>
        </form>

        {/* Security Notice Footer */}
        <div className="mt-5 pt-4 border-t border-[#2E2E2E]/50 text-center">
          <p className="text-[10px] text-[#A3A3A3] leading-tight font-mono">
            UNAUTHORIZED ACCESS IS STRICTLY MONITORED.
            <br />
            FAZBEAR ENTERTAINMENT HOLDS NO LIABILITY FOR ON-DUTY ACCIDENTS.
          </p>
        </div>
      </div>

      <footer className="mt-6 text-center text-xs text-[#A3A3A3] font-mono animate-login-enter">
        Fazbear Entertainment Security Division &copy; 1987-Present. All rights reserved.
      </footer>
    </div>
  );
}