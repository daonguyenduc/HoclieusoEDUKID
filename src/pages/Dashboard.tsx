import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { materialService } from '../services/materialService';
import { LearningMaterial } from '../types';
import MaterialCard from '../components/MaterialCard';
import { motion } from 'motion/react';
import { Sparkles, Calendar, ArrowRight, Play, BookmarkCheck, Brain, BookOpen, Palette, Heart, ChevronRight, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { seedDataIfEmpty } from '../lib/seedData';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const [recommended, setRecommended] = useState<LearningMaterial[]>([]);
  const [history, setHistory] = useState<LearningMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const userLevel = user?.classId.split(' ')[0] || '';

  useEffect(() => {
    async function init() {
      if (!user) return;
      
      try {
        await seedDataIfEmpty();
        
        const [recData, histData] = await Promise.all([
          materialService.getRecommendedMaterials([userLevel], 10),
          materialService.getHistory(user.uid)
        ]);
        
        setRecommended(recData);
        setHistory(histData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [user]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
      </div>
    );
  }

  const mainCategories = [
    { 
      label: 'Phát triển nhận thức', 
      id: 'cognitive', 
      icon: <Brain size={28} />, 
      color: 'from-blue-500 to-blue-600', 
      lightColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      desc: 'Khám phá thế giới' 
    },
    { 
      label: 'Phát triển ngôn ngữ', 
      id: 'language', 
      icon: <BookOpen size={28} />, 
      color: 'from-orange-500 to-orange-600', 
      lightColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      desc: 'Văn học & Chữ cái' 
    },
    { 
      label: 'Phát triển thẩm mỹ', 
      id: 'aesthetic', 
      icon: <Palette size={28} />, 
      color: 'from-pink-500 to-pink-600', 
      lightColor: 'bg-pink-50',
      textColor: 'text-pink-600',
      desc: 'Âm nhạc & Tạo hình' 
    },
    { 
      label: 'Giáo dục kỹ năng sống', 
      id: 'life_skills', 
      icon: <Heart size={28} />, 
      color: 'from-emerald-500 to-emerald-600', 
      lightColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      desc: 'Vệ sinh & Kỹ năng' 
    },
  ];

  return (
    <div className="space-y-12 pb-20 max-w-[1400px] mx-auto">
      {/* Popular Materials Carousel */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter" style={{ fontFamily: 'Verdana, sans-serif' }}>
              Học liệu <span className="text-orange-500">phổ biến nhất</span> khối {userLevel}
            </h2>
            <p className="text-sm text-slate-500 font-medium italic">Những học liệu có lượt xem và lượt lưu cao nhất</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => scroll('left')}
              className="p-2 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={() => scroll('right')}
              className="p-2 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm"
            >
              <ChevronRight size={20} />
            </button>
            <div className="w-4" />
            <Link to="/materials" className="text-xs font-black text-orange-500 hover:text-orange-600 uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-xl transition-colors">
              Xem tất cả
            </Link>
          </div>
        </div>
        
        <div 
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {recommended.map((item) => (
            <div key={item.id} className="min-w-[300px] md:min-w-[350px] lg:min-w-[400px] snap-start">
              <MaterialCard material={item} />
            </div>
          ))}
        </div>
      </section>

      {/* Explore Categories Grid */}
      <section>
        <h2 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tighter" style={{ fontFamily: 'Verdana, sans-serif' }}>
          Lĩnh vực phát triển
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {mainCategories.map((cat) => (
            <Link key={cat.id} to={`/materials?field=${cat.id}`}>
              <motion.div
                whileHover={{ y: -12, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative bg-white rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all p-10 flex flex-col items-center text-center overflow-hidden"
              >
                {/* Background Decor */}
                <div className={cn("absolute top-0 right-0 w-32 h-32 rounded-bl-[5rem] opacity-5 transition-opacity group-hover:opacity-10 bg-gradient-to-br", cat.color)} />
                
                <div className={cn("p-6 rounded-3xl mb-8 shadow-xl shadow-slate-100 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 bg-gradient-to-br text-white", cat.color)}>
                  {cat.icon}
                </div>
                
                <div className="space-y-2 relative z-10">
                  <h3 
                    className="font-black text-slate-800 uppercase tracking-tight leading-tight whitespace-nowrap"
                    style={{ fontFamily: 'Verdana, sans-serif', fontSize: '18px' }}
                  >
                    {cat.label}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{cat.desc}</p>
                </div>

                <div className="mt-8 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-300 group-hover:text-orange-500 transition-colors">
                  Khám phá ngay
                  <ArrowRight size={12} className="transform group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* History / Continue section */}
      {history.length > 0 && (
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 
                className="text-xl font-bold text-slate-900 tracking-tight uppercase"
                style={{ fontFamily: 'Verdana, sans-serif' }}
              >
                Vừa mở gần đây
              </h2>
            </div>
            <Link to="/history" className="text-sm font-bold text-slate-400 hover:text-slate-600">Xem tất cả</Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {history.slice(0, 4).map((item) => (
              <MaterialCard key={item.id} material={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
