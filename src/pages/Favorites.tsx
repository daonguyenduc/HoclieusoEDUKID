import { useEffect, useState, useMemo, ReactNode } from 'react';
import { materialService } from '../services/materialService';
import { LearningMaterial, DevelopmentField, FIELD_LABELS, MaterialType } from '../types';
import MaterialCard from '../components/MaterialCard';
import { Bookmark, Search, LayoutGrid, ChevronDown, Brain, BookOpen, Palette, Heart, Play, FileText, Gamepad2, Square, X, BarChart3, Printer, PrinterCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const TYPE_LABELS: Record<MaterialType, string> = {
  video: 'Video bài giảng',
  pdf: 'Tài liệu PDF',
  game: 'Trò chơi tương tác',
  flashcard: 'Flashcard / Hình ảnh'
};

const typeIcons: Record<string, ReactNode> = {
  video: <Play size={16} />,
  pdf: <FileText size={16} />,
  game: <Gamepad2 size={16} />,
  flashcard: <Square size={16} />
};

const fieldIcons: Record<string, ReactNode> = {
  cognitive: <Brain size={18} />,
  language: <BookOpen size={18} />,
  aesthetic: <Palette size={18} />,
  life_skills: <Heart size={18} />
};

export default function Favorites() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeField, setActiveField] = useState<string>('all');
  const [activeType, setActiveType] = useState<string>('all');
  const [isFieldDropdownOpen, setIsFieldDropdownOpen] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  
  // Selection & Printing states
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isPrinting, setIsPrinting] = useState(false);
  const [printStatus, setPrintStatus] = useState<string>('');

  useEffect(() => {
    async function fetch() {
      if (!user) return;
      const data = await materialService.getFavorites(user.uid);
      setMaterials(data);
      setLoading(false);
    }
    fetch();
  }, [user]);

  const filteredMaterials = useMemo(() => {
    return materials.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesField = activeField === 'all' || item.developmentField === activeField;
      const matchesType = activeType === 'all' || item.type === activeType;
      return matchesSearch && matchesField && matchesType;
    });
  }, [materials, searchQuery, activeField, activeType]);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkPrint = async () => {
    const selectedMaterials = materials.filter(m => selectedIds.has(m.id) && m.type === 'pdf');
    
    if (selectedMaterials.length === 0) {
      alert('Vui lòng chọn ít nhất một học liệu PDF để in.');
      return;
    }

    setIsPrinting(true);
    setPrintStatus(`Đang chuẩn bị in ${selectedMaterials.length} tài liệu...`);

    try {
      // Due to browser security (CORS), cross-origin PDF files cannot be printed 
      // automatically using hidden iframes. The most reliable way is to open 
      // them in new tabs for the user to print individually.
      for (let i = 0; i < selectedMaterials.length; i++) {
        const material = selectedMaterials[i];
        setPrintStatus(`Đang mở tài liệu (${i + 1}/${selectedMaterials.length}): ${material.title}`);
        
        // Open the PDF directly in a new tab. 
        // Browsers might block this after the first one, so we add a delay.
        const win = window.open(material.url, '_blank');
        
        if (i === 0 && (!win || win.closed || typeof win.closed === 'undefined')) {
          setPrintStatus('Vui lòng cho phép hiện cửa sổ bật lên (popups) để in hàng loạt.');
          await new Promise(r => setTimeout(r, 4000));
        }

        // Delay between opening tabs to help with popup blockers
        await new Promise(r => setTimeout(r, 800));
      }
      
      setPrintStatus('Đã mở tất cả tài liệu! Bạn có thể in từng mục ở các tab vừa mở.');
      setTimeout(() => {
        setIsPrinting(false);
        setPrintStatus('');
        setIsSelectionMode(false);
        setSelectedIds(new Set());
      }, 5000);
    } catch (error) {
      console.error("Bulk print failed:", error);
      setIsPrinting(false);
      setPrintStatus('Có lỗi xảy ra khi chuẩn bị in.');
    }
  };

  const stats = useMemo(() => {
    const counts = {
      total: materials.length,
      fields: {} as Record<string, number>,
      types: {} as Record<string, number>
    };
    
    materials.forEach(m => {
      counts.fields[m.developmentField] = (counts.fields[m.developmentField] || 0) + 1;
      counts.types[m.type] = (counts.types[m.type] || 0) + 1;
    });

    return counts;
  }, [materials]);

  return (
    <div className="space-y-8 pb-20">
      <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none" style={{ fontFamily: 'Verdana, sans-serif' }}>Học liệu đã lưu</h1>
            {!loading && materials.length > 0 && (
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Tổng:</span>
                <span className="text-xs font-black text-slate-900 leading-none">{stats.total}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {!loading && materials.length > 0 && (
              <div className="w-full sm:w-40 md:w-44 lg:w-48">
                <button
                  onClick={() => {
                    setIsSelectionMode(!isSelectionMode);
                    if (isSelectionMode) setSelectedIds(new Set());
                  }}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-[10px] font-black uppercase tracking-wider transition-all shadow-md active:scale-95",
                    isSelectionMode 
                      ? "bg-slate-900 border-slate-900 text-white" 
                      : "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 hover:border-indigo-700 shadow-indigo-100"
                  )}
                >
                  {isSelectionMode ? <X size={14} /> : <Printer size={14} />}
                  {isSelectionMode ? 'Hủy chọn' : 'In học liệu PDF'}
                </button>
              </div>
            )}
            
            {!loading && materials.length > 0 && !isSelectionMode && (
              <div className="flex items-center gap-2">
                {Object.entries(stats.fields).map(([field, count]) => (
                  <div key={field} className="group hidden xs:flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-full text-slate-400">
                    <span className="text-blue-500 transform scale-75">{fieldIcons[field]}</span>
                    <span className="text-[10px] font-black text-slate-600 leading-none">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selection Bar */}
        <AnimatePresence>
          {isSelectionMode && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-[2rem] bg-orange-50 border border-orange-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white">
                    <Printer size={18} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-orange-900 uppercase tracking-tight">Đã chọn {selectedIds.size} học liệu</h3>
                    <p className="text-[10px] font-medium text-orange-600 italic">Lưu ý: Chỉ hỗ trợ in hàng loạt cho các tài liệu định dạng PDF</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      const allPdfIds = filteredMaterials.filter(m => m.type === 'pdf').map(m => m.id);
                      setSelectedIds(new Set(allPdfIds));
                    }}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider text-orange-700 hover:bg-orange-100 transition-all border border-orange-200"
                  >
                    Chọn tất cả PDF
                  </button>
                  <button
                    disabled={selectedIds.size === 0 || isPrinting}
                    onClick={handleBulkPrint}
                    className={cn(
                      "flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-md",
                      selectedIds.size > 0 && !isPrinting
                        ? "bg-orange-500 text-white hover:bg-orange-600 hover:shadow-lg active:scale-95"
                        : "bg-orange-200 text-orange-400 cursor-not-allowed shadow-none"
                    )}
                  >
                    {isPrinting ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Printer size={16} /></motion.div> : <PrinterCheck size={16} />}
                    In hàng loạt ({selectedIds.size})
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Printing Status Overlay */}
        <AnimatePresence>
          {isPrinting && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-sm bg-white rounded-[3rem] p-8 shadow-2xl border border-slate-100 text-center space-y-6"
              >
                <div className="relative mx-auto w-24 h-24">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-4 border-slate-100 border-t-blue-500"
                  />
                  <div className="absolute inset-4 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                    <Printer size={32} />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Đang chuẩn bị in</h3>
                  <p className="text-sm font-medium text-slate-500">{printStatus}</p>
                </div>

                {printStatus.includes('Hoàn tất') ? (
                  <div className="flex items-center justify-center gap-2 text-emerald-500 font-black uppercase text-xs">
                    <CheckCircle2 size={16} />
                    <span>Thành công</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 text-slate-400 font-bold italic text-[10px]">
                    <AlertCircle size={14} />
                    <span>Lưu ý: Bạn cần xác nhận ở hộp thoại in của trình duyệt</span>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Box */}
          <div className="flex-1 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-3 pl-12 pr-10 text-sm font-bold focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 rounded-full text-slate-400"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="w-full sm:w-44 md:w-48 lg:w-56 relative">
              <button
                onClick={() => { setIsFieldDropdownOpen(!isFieldDropdownOpen); setIsTypeDropdownOpen(false); }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-[10px] font-black uppercase tracking-wider transition-all",
                  activeField !== 'all' ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-50" : "bg-white border-slate-100 text-slate-700 hover:border-slate-200"
                )}
              >
                <div className="flex items-center gap-2 truncate">
                  {activeField !== 'all' ? <span className="scale-75">{fieldIcons[activeField]}</span> : <LayoutGrid size={14} className="opacity-40" />}
                  <span className="truncate">{activeField !== 'all' ? FIELD_LABELS[activeField as DevelopmentField] : 'Lĩnh vực'}</span>
                </div>
                <ChevronDown size={14} className={cn("transition-transform opacity-50", isFieldDropdownOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {isFieldDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setIsFieldDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 4, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 md:left-0 top-full z-30 mt-1 w-full min-w-[240px] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl p-1.5"
                    >
                      <button
                        onClick={() => { setActiveField('all'); setIsFieldDropdownOpen(false); }}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-tight transition-all",
                          activeField === 'all' ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        <LayoutGrid size={14} />
                        Tất cả lĩnh vực
                      </button>
                      {Object.keys(FIELD_LABELS).map((id) => (
                        <button
                          key={id}
                          onClick={() => { setActiveField(id); setIsFieldDropdownOpen(false); }}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-tight transition-all",
                            activeField === id ? "bg-blue-50 text-blue-600" : "text-slate-600 hover:bg-slate-50"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span className="scale-75">{fieldIcons[id]}</span>
                            {FIELD_LABELS[id as DevelopmentField]}
                          </div>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-400 rounded-full">
                            {stats.fields[id] || 0}
                          </span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="w-full sm:w-40 md:w-44 lg:w-48 relative">
              <button
                onClick={() => { setIsTypeDropdownOpen(!isTypeDropdownOpen); setIsFieldDropdownOpen(false); }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-[10px] font-black uppercase tracking-wider transition-all",
                  activeType !== 'all' ? "bg-orange-600 border-orange-600 text-white shadow-lg shadow-orange-50" : "bg-white border-slate-100 text-slate-700 hover:border-slate-200"
                )}
              >
                <div className="flex items-center gap-2 truncate">
                  {activeType !== 'all' ? <span className="scale-75">{typeIcons[activeType]}</span> : <BarChart3 size={14} className="opacity-40" />}
                  <span className="truncate">{activeType !== 'all' ? TYPE_LABELS[activeType as MaterialType] : 'Học liệu'}</span>
                </div>
                <ChevronDown size={14} className={cn("transition-transform opacity-50", isTypeDropdownOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {isTypeDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setIsTypeDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 4, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full z-30 mt-1 w-full min-w-[220px] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl p-1.5"
                    >
                      <button
                        onClick={() => { setActiveType('all'); setIsTypeDropdownOpen(false); }}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-tight transition-all",
                          activeType === 'all' ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        <BarChart3 size={14} />
                        Tất cả định dạng
                      </button>
                      {Object.keys(TYPE_LABELS).map((id) => (
                        <button
                          key={id}
                          onClick={() => { setActiveType(id); setIsTypeDropdownOpen(false); }}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-tight transition-all",
                            activeType === id ? "bg-orange-50 text-orange-600" : "text-slate-600 hover:bg-slate-50"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span className="scale-75">{typeIcons[id]}</span>
                            {TYPE_LABELS[id as MaterialType]}
                          </div>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-400 rounded-full">
                            {stats.types[id] || 0}
                          </span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

      </div>


      {loading ? (

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-10">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="h-[400px] bg-white rounded-[2.5rem] animate-pulse border border-slate-100" />
          ))}
        </div>
      ) : filteredMaterials.length > 0 ? (
        <motion.div 
          layout
          className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-10"
        >
          {filteredMaterials.map(item => (
            <div key={item.id} className={cn("transition-opacity duration-300", isSelectionMode && item.type !== 'pdf' && "opacity-40 grayscale-[0.5] pointer-events-none")}>
              <MaterialCard 
                material={item} 
                isInitiallySaved={true} 
                selectable={isSelectionMode && item.type === 'pdf'}
                isSelected={selectedIds.has(item.id)}
                onSelect={toggleSelect}
              />
            </div>
          ))}
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[4rem] bg-white border border-slate-100 py-32 text-center shadow-sm">
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-slate-50 text-slate-200">
             <Bookmark size={48} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter" style={{ fontFamily: 'Verdana, sans-serif' }}>Không có kết quả</h1>
          <p className="mt-4 max-w-sm text-slate-400 font-medium text-sm leading-relaxed px-6">
             {materials.length === 0 
               ? "Bạn chưa lưu bất kỳ học liệu nào. Hãy khám phá và nhấn vào biểu tượng bookmark để lưu học liệu quan tâm."
               : "Không tìm thấy học liệu khớp với các tiêu chí lọc hiện tại."}
          </p>
          {materials.length > 0 && (
            <button 
              onClick={() => { setSearchQuery(''); setActiveField('all'); setActiveType('all'); }}
              className="mt-10 px-8 py-3 bg-slate-100 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-900 hover:text-white transition-all shadow-sm"
            >
              Đặt lại bộ lọc
            </button>
          )}
        </div>
      )}
    </div>
  );
}

