import { ReactNode, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  Home, 
  BookMarked, 
  Library, 
  History as HistoryIcon, 
  User, 
  LogOut, 
  Menu, 
  X,
  Search,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, signOut } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Trang chủ', icon: Home, path: '/' },
    { name: 'Kho học liệu', icon: Library, path: '/materials' },
    { name: 'Đã lưu', icon: BookMarked, path: '/favorites' },
    { name: 'Lịch sử xem', icon: HistoryIcon, path: '/history' },
    { name: 'Hồ sơ', icon: User, path: '/profile' },
  ];

  return (
    <div className="flex h-screen bg-app-bg text-slate-800">
      {/* Sidebar Navigation */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 256 : 80 }}
        className="relative z-20 flex flex-col border-r border-slate-200 bg-white shadow-sm"
      >
        <div className="flex h-20 items-center gap-3 px-6 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shrink-0 shadow-lg shadow-orange-100">
              E
            </div>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="overflow-hidden"
              >
                <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-900">EDUKID</h1>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Học Liệu Số</p>
              </motion.div>
            )}
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium",
                isActive 
                  ? "bg-orange-50 text-orange-600" 
                  : "text-slate-500 hover:bg-slate-50 transition-colors"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} className={isActive ? "text-orange-600" : "text-slate-400"} />
                  {isSidebarOpen && <span className="whitespace-nowrap">{item.name}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-emerald-100 border-2 border-white shadow-sm shrink-0 flex items-center justify-center text-emerald-600 font-bold">
              {user?.fullName.charAt(0)}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold truncate">{user?.fullName}</p>
                <p className="text-[11px] text-slate-500 font-medium uppercase tracking-tight truncate">
                  Lớp {user?.classId} • {user?.role}
                </p>
              </div>
            )}
            <button 
              onClick={signOut}
              className="text-slate-400 hover:text-red-500 transition-colors shrink-0"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-24 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm hover:text-slate-900"
        >
          {isSidebarOpen ? <X size={12} /> : <Menu size={12} />}
        </button>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="flex-1 max-w-xl relative">
            <span className="absolute inset-y-0 left-4 flex items-center text-slate-400">
              <Search size={18} />
            </span>
            <input 
              type="text" 
              placeholder="Tìm kiếm bài giảng, trò chơi, video..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-100 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-200 focus:border-orange-400 transition-all text-sm outline-none" 
            />
          </div>
          
          <div className="flex items-center gap-4 ml-8">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-bold uppercase tracking-wide whitespace-nowrap">Giảng dạy Trực tiếp</span>
            </div>
            <button className="relative p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 shadow-sm transition-all group">
              <Bell size={20} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Dynamic content view */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
}
