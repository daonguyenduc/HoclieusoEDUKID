import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { User as UserIcon, GraduationCap, School, LogOut, Bookmark, History, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Profile() {
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState({ saved: 0, viewed: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      if (!user) return;
      try {
        const savedSnap = await getDocs(collection(db, 'users', user.uid, 'favorites'));
        const historySnap = await getDocs(collection(db, 'users', user.uid, 'history'));
        setStats({
          saved: savedSnap.size,
          viewed: historySnap.size
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoadingStats(false);
      }
    }
    fetchStats();
  }, [user]);

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto pb-10">
      {/* Header - Compact */}
      <div className="mb-6 flex items-end justify-between border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase" style={{ fontFamily: 'Verdana, sans-serif' }}>
            Hồ sơ giáo viên
          </h1>
          <div className="h-1 w-12 bg-orange-500 rounded-full mt-1" />
        </div>
        <button 
          onClick={signOut}
          className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl font-bold uppercase tracking-widest text-[8px] hover:bg-red-50 hover:text-red-500 transition-all flex items-center gap-2"
        >
          <LogOut size={14} />
          Đăng xuất
        </button>
      </div>

      <div className="space-y-6">
        {/* Main Info Card - Horizontal & Compact */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-slate-50 rounded-bl-full -mr-24 -mt-24 z-0 opacity-40" />
          
          <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-slate-50">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.fullName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-200 text-2xl font-black">
                    {user.fullName.charAt(0)}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-lg border-2 border-white">
                <ShieldCheck size={12} />
              </div>
            </div>

            {/* Basic Info */}
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div>
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight" style={{ fontFamily: 'Verdana, sans-serif' }}>
                  {user.fullName}
                </h2>
                <span className="inline-block mt-1 px-2 py-0.5 bg-orange-50 text-orange-600 rounded text-[9px] font-black uppercase tracking-widest">
                  {user.role}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-2 max-w-md mx-auto md:mx-0">
                <div className="flex items-center gap-2">
                  <School size={14} className="text-slate-400" />
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">{user.schoolName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap size={14} className="text-slate-400" />
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">{user.classId}</span>
                </div>
              </div>
            </div>

            {/* Stats - Integrated Right */}
            <div className="flex gap-4 md:border-l md:border-slate-100 md:pl-8">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-blue-500 mb-1">
                  <History size={16} />
                  <span className="text-3xl font-black tracking-tighter">{loadingStats ? '...' : stats.viewed}</span>
                </div>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] whitespace-nowrap">Đã xem</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-orange-500 mb-1">
                  <Bookmark size={16} />
                  <span className="text-3xl font-black tracking-tighter">{loadingStats ? '...' : stats.saved}</span>
                </div>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] whitespace-nowrap">Đã lưu</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar - Low profile */}
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center gap-3 text-slate-400">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span className="text-[9px] font-bold uppercase tracking-widest">Tài khoản đã xác thực</span>
          </div>
          <div className="flex gap-6">
            <button className="text-[9px] font-black text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors">
              Hỗ trợ kỹ thuật
            </button>
            <button className="text-[9px] font-black text-slate-400 hover:text-orange-500 uppercase tracking-widest transition-colors">
              Đổi mật khẩu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

