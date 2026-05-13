import { useEffect, useState, useMemo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { materialService } from '../services/materialService';
import { LearningMaterial, DevelopmentField, FIELD_LABELS } from '../types';
import MaterialCard from '../components/MaterialCard';
import { Search, Filter, SlidersHorizontal, LayoutGrid, ChevronDown, Brain, BookOpen, Palette, Heart } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';
import { useSearchParams } from 'react-router-dom';

const types = [
  { label: 'Tất cả', id: 'all' },
  { label: 'Game', id: 'game' },
  { label: 'PDF', id: 'pdf' },
  { label: 'Flashcard', id: 'flashcard' },
  { label: 'Video', id: 'video' }
];

const fields = [
  { label: 'Tất cả lĩnh vực', id: 'all' },
  { label: 'Phát triển nhận thức', id: 'cognitive' },
  { label: 'Phát triển ngôn ngữ', id: 'language' },
  { label: 'Phát triển thẩm mỹ', id: 'aesthetic' },
  { label: 'Giáo dục kỹ năng sống', id: 'life_skills' }
];

const levels = ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'];

export default function Materials() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'views' | 'saves'>('newest');
  const [isFieldDropdownOpen, setIsFieldDropdownOpen] = useState(false);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const activeField = searchParams.get('field');
  const userLevel = user?.classId.split(' ')[0] || '';

  const materialsForLevel = useMemo(() => 
    materials.filter(m => m.classLevels.includes(userLevel)),
    [materials, userLevel]
  );

  const activeFieldMaterials = useMemo(() => 
    activeField && activeField !== 'all' 
      ? materialsForLevel.filter(m => m.developmentField === activeField)
      : materialsForLevel,
    [activeField, materialsForLevel]
  );

  const filteredMaterials = useMemo(() => {
    let result = [...materialsForLevel];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(m => 
        m.title.toLowerCase().includes(searchLower) || 
        m.topic.toLowerCase().includes(searchLower)
      );
    }

    if (activeType !== 'all') {
      result = result.filter(m => m.type === activeType);
    }

    if (activeField && activeField !== 'all') {
      result = result.filter(m => m.developmentField === activeField);
    } else if (!activeField) {
      result = [];
    }

    // Apply sorting
    result.sort((a, b) => {
      if (sortBy === 'views') return (b.viewCount || 0) - (a.viewCount || 0);
      if (sortBy === 'saves') return (b.saveCount || 0) - (a.saveCount || 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  }, [search, activeType, activeField, materialsForLevel, sortBy]);

  const totalCountForLevel = materialsForLevel.length;

  const fieldCounts = useMemo(() => 
    fields.reduce((acc, field) => {
      if (field.id === 'all') {
        acc[field.id] = totalCountForLevel;
      } else {
        acc[field.id] = materialsForLevel.filter(m => m.developmentField === field.id).length;
      }
      return acc;
    }, {} as Record<string, number>),
    [materialsForLevel, totalCountForLevel]
  );

  const typeCounts = useMemo(() => 
    types.reduce((acc, type) => {
      if (type.id === 'all') {
        acc[type.id] = activeFieldMaterials.length;
      } else {
        acc[type.id] = activeFieldMaterials.filter(m => m.type === type.id).length;
      }
      return acc;
    }, {} as Record<string, number>),
    [activeFieldMaterials]
  );

  useEffect(() => {
    async function fetch() {
      const data = await materialService.getAllMaterials();
      setMaterials(data);
      setLoading(false);
    }
    fetch();
  }, []);

  const fieldIcons: Record<string, ReactNode> = {
    cognitive: <Brain size={20} />,
    language: <BookOpen size={20} />,
    aesthetic: <Palette size={20} />,
    life_skills: <Heart size={20} />
  };

  const fieldImages: Record<string, string> = {
    cognitive: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=400&q=80',
    language: 'https://images.unsplash.com/photo-1546776310-eef45dd6d63c?auto=format&fit=crop&w=400&q=80',
    aesthetic: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80',
    life_skills: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80'
  };

  const fieldColors: Record<string, string> = {
    cognitive: 'from-blue-400 to-blue-600',
    language: 'from-orange-400 to-orange-600',
    aesthetic: 'from-pink-400 to-pink-600',
    life_skills: 'from-emerald-400 to-emerald-600'
  };

  if (loading) {
    return (
      <div className="flex py-20 justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20 max-w-[1400px] mx-auto">
      {/* Header Section */}
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-6">
        <h1 
          className="text-4xl font-black text-slate-900 tracking-tight uppercase"
          style={{ fontFamily: 'Verdana, sans-serif' }}
        >
          {activeField ? FIELD_LABELS[activeField as DevelopmentField] : 'Kho học liệu'}
        </h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-900 rounded-full border border-slate-900 shadow-md">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Khối lớp:</span>
            <span className="text-sm font-black text-white uppercase">{userLevel}</span>
            <span className="text-xs font-bold text-slate-400">({totalCountForLevel})</span>
          </div>
        </div>
      </div>

      {!activeField ? (
        /* LANDING VIEW: Categories with counts */
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {fields.filter(f => f.id !== 'all').map((field) => (
            <motion.div
              key={field.id}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSearchParams({ field: field.id })}
              className="group cursor-pointer relative overflow-hidden rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden m-3 rounded-[1.8rem]">
                <img 
                  src={fieldImages[field.id]} 
                  alt={field.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className={cn("absolute inset-0 opacity-20 bg-gradient-to-br", fieldColors[field.id])} />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-[10px] font-black text-slate-900 shadow-sm">
                  {fieldCounts[field.id]} học liệu
                </div>
              </div>
              
              <div className="px-6 pb-6 pt-2 text-center">
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-orange-500 transition-colors uppercase tracking-tight">{field.label}</h3>
                <p className="text-[11px] text-slate-400 font-medium mt-1 uppercase tracking-widest group-hover:text-slate-600">Khám phá ngay ➔</p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        /* CONTENT VIEW: Filters with Sub-counts */
        <div className="space-y-8">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
                {/* Field Dropdown */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <button
  onClick={() => setIsFieldDropdownOpen(!isFieldDropdownOpen)}
  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition-all hover:border-slate-300 shadow-sm"
>
  <span className="text-slate-400">{activeField ? fieldIcons[activeField] : <LayoutGrid size={20} />}</span>
  <span className="max-w-[200px] truncate uppercase">{activeField ? FIELD_LABELS[activeField as DevelopmentField] : 'Lĩnh vực'}</span>
  <ChevronDown size={18} className={cn("transition-transform text-slate-400", isFieldDropdownOpen && "rotate-180")} />
</button>

{isFieldDropdownOpen && (
  <>
    <div className="fixed inset-0 z-10" onClick={() => setIsFieldDropdownOpen(false)} />
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 4, scale: 1 }}
      className="absolute left-0 top-full z-20 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
    >
      <div className="p-2">
        {fields.filter(f => f.id !== 'all').map((field) => (
          <button
            key={field.id}
            onClick={() => {
              setSearchParams({ field: field.id });
              setIsFieldDropdownOpen(false);
            }}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-xs font-black transition-all",
              activeField === field.id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <div className="flex items-center gap-3">
              <span className={activeField === field.id ? "text-white" : "text-slate-400"}>{fieldIcons[field.id]}</span>
              <span className="uppercase tracking-tight">{field.label}</span>
            </div>
            <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full", activeField === field.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-400")}>
              {fieldCounts[field.id]}
            </span>
          </button>
        ))}
                            <div className="my-1 h-px bg-slate-100" />
                            <button
                              onClick={() => {
                                setSearchParams({});
                                setIsFieldDropdownOpen(false);
                              }}
                              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold text-orange-500 hover:bg-orange-50"
                            >
                              <LayoutGrid size={18} />
                              Trở về danh mục chính
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </div>

                  <div className="h-8 w-px bg-slate-200 hidden lg:block" />

                  {/* Format Tabs with Counts */}
                  <div className="flex flex-wrap items-center gap-2">
                    {types.map(type => (
                      <button
                        key={type.id}
                        onClick={() => setActiveType(type.id)}
                        className={cn(
                          "flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-black transition-all whitespace-nowrap border uppercase tracking-wider",
                          activeType === type.id 
                            ? "bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-100" 
                            : "bg-white text-slate-500 border-slate-100 hover:bg-slate-50"
                        )}
                      >
                        {type.label}
                        <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full", activeType === type.id ? "bg-white/20" : "bg-slate-100")}>
                          {typeCounts[type.id]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Sorting Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => { setIsSortDropdownOpen(!isSortDropdownOpen); setIsFieldDropdownOpen(false); }}
                      className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[10px] font-black text-slate-700 transition-all hover:border-slate-300 shadow-sm uppercase tracking-wider"
                    >
                      <SlidersHorizontal size={14} className="text-slate-400" />
                      <span>
                        {sortBy === 'newest' && 'Mới nhất'}
                        {sortBy === 'views' && 'Xem nhiều nhất'}
                        {sortBy === 'saves' && 'Lưu nhiều nhất'}
                      </span>
                      <ChevronDown size={14} className={cn("transition-transform text-slate-400", isSortDropdownOpen && "rotate-180")} />
                    </button>

                    <AnimatePresence>
                      {isSortDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setIsSortDropdownOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 4, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl p-1.5"
                          >
                            <button
                              onClick={() => { setSortBy('newest'); setIsSortDropdownOpen(false); }}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-tight transition-all",
                                sortBy === 'newest' ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              Mới nhất
                            </button>
                            <button
                              onClick={() => { setSortBy('views'); setIsSortDropdownOpen(false); }}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-tight transition-all",
                                sortBy === 'views' ? "bg-blue-50 text-blue-600 font-black shadow-sm shadow-blue-100" : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              <div className="flex items-center gap-2">
                                <Search size={14} />
                                Xem nhiều nhất
                              </div>
                            </button>
                            <button
                              onClick={() => { setSortBy('saves'); setIsSortDropdownOpen(false); }}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-tight transition-all",
                                sortBy === 'saves' ? "bg-pink-50 text-pink-600 font-black shadow-sm shadow-pink-100" : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              <div className="flex items-center gap-2">
                                <Heart size={14} />
                                Lưu nhiều nhất
                              </div>
                            </button>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Sub-Search */}
                  <div className="relative w-full lg:w-64">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      placeholder="Tìm trong mục này..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-2xl bg-slate-50 py-3 pl-10 pr-4 text-xs font-medium focus:bg-white outline-none ring-slate-100 focus:ring-2 transition-all border border-slate-100 shadow-inner"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {filteredMaterials.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredMaterials.map(item => (
                <MaterialCard key={item.id} material={item} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <Filter size={64} className="mb-4 text-slate-300" />
              <p className="text-xl font-bold text-slate-400">Không có học liệu {activeType !== 'all' ? activeType : ''} nào phù hợp.</p>
              <button 
                onClick={() => { setActiveType('all'); setSearch(''); }}
                className="mt-4 text-sm font-bold text-orange-500 hover:underline"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
