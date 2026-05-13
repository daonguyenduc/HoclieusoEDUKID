import { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { LogIn, ShieldCheck, BookOpen } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function Login() {
  const { user, signIn, mockLogin, loading } = useAuth();

  const [isSigningIn, setIsSigningIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleMockSignIn = async () => {
    setIsSigningIn(true);
    try {
      await mockLogin();
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signIn();
    } finally {
      setIsSigningIn(false);
    }
  };

  if (user) return <Navigate to="/" />;

  const isBtnDisabled = loading || isSigningIn;

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg p-4 text-slate-800">
      {/* Background patterns */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-orange-200 blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-mint-200 blur-3xl"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md bg-white p-8 rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] border border-slate-100"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-200">
            <BookOpen size={40} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">EduKid Pro</h1>
          <p className="mt-2 text-slate-500">Hệ thống Học liệu số Mầm non chuyên nghiệp</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">Tên đăng nhập</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="teacher@school.edu" 
                className="w-full rounded-2xl bg-slate-50 px-5 py-4 font-medium transition-focus focus:outline-none focus:ring-2 focus:ring-orange-100"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">Mật khẩu</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full rounded-2xl bg-slate-50 px-5 py-4 font-medium transition-focus focus:outline-none focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-orange-500 focus:ring-orange-500" defaultChecked />
              <span className="text-xs font-medium text-slate-500 group-hover:text-slate-700">Ghi nhớ đăng nhập</span>
            </label>
            <button className="text-xs font-bold text-orange-500 hover:text-orange-600">Quên mật khẩu?</button>
          </div>

          <button
            onClick={handleMockSignIn}
            disabled={isBtnDisabled}
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-orange-500 px-6 py-4 font-bold text-white transition-all hover:bg-orange-600 hover:shadow-xl active:scale-[0.98] disabled:opacity-50"
          >
            <LogIn size={20} />
            {isBtnDisabled ? 'Đang chuẩn bị...' : 'Đăng nhập'}
          </button>
          
          <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-300">
            <div className="h-px flex-1 bg-slate-100"></div>
            <span>Hoặc đăng nhập nhanh</span>
            <div className="h-px flex-1 bg-slate-100"></div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={isBtnDisabled}
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-white border border-slate-200 px-6 py-4 font-bold text-slate-700 transition-all hover:bg-slate-50 hover:shadow-md active:scale-[0.98] disabled:opacity-50"
          >
            <img src="https://www.google.com/favicon.ico" alt="google" className="w-5 h-5" />
            {isBtnDisabled ? 'Chờ giây lát...' : 'Đăng nhập với Google'}
          </button>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <ShieldCheck className="mx-auto mb-2 text-orange-500" size={24} />
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Bảo mật</p>
              <p className="text-xs font-medium mt-1">Đăng nhập JWT</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <BookOpen className="mx-auto mb-2 text-orange-500" size={24} />
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Cá nhân</p>
              <p className="text-xs font-medium mt-1">Sắp xếp học liệu</p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-slate-400">
            © 2026 VNAisoft. Được phát triển cho giảng dạy thực tế.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
