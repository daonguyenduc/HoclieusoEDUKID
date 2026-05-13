import { useState, MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Play, Bookmark, BookmarkCheck, FileText, Video, Gamepad2, Layers, Eye, Heart, Square } from 'lucide-react';
import { LearningMaterial, FIELD_LABELS } from '../types';
import { cn } from '../lib/utils';
import { materialService } from '../services/materialService';
import { useAuth } from '../hooks/useAuth';

interface MaterialCardProps {
  material: LearningMaterial;
  isInitiallySaved?: boolean;
  selectable?: boolean;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  key?: string | number;
}

const typeConfig = {
  video: { icon: Video, label: 'Video', color: 'text-red-500', bg: 'bg-red-50' },
  game: { icon: Gamepad2, label: 'Trò chơi', color: 'text-purple-500', bg: 'bg-purple-50' },
  pdf: { icon: FileText, label: 'PDF', color: 'text-orange-500', bg: 'bg-orange-50' },
  flashcard: { icon: Layers, label: 'Flashcard', color: 'text-emerald-500', bg: 'bg-emerald-50' },
};

export default function MaterialCard({ 
  material, 
  isInitiallySaved = false,
  selectable = false,
  isSelected = false,
  onSelect
}: MaterialCardProps) {
  const [isSaved, setIsSaved] = useState(isInitiallySaved);
  const { user } = useAuth();
  const config = typeConfig[material.type as keyof typeof typeConfig] || typeConfig.pdf;

  const handleToggleSave = async (e: MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    const newState = await materialService.toggleSaveMaterial(user.uid, material.id, isSaved);
    setIsSaved(newState);
  };

  const handleSelect = (e: MouseEvent) => {
    e.stopPropagation();
    if (onSelect) onSelect(material.id);
  };

  const handleOpen = async () => {
    if (!user) return;
    window.open(material.url, '_blank');
    await materialService.addToHistory(user.uid, material.id);
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      onClick={selectable ? handleSelect : undefined}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl bg-white border transition-all hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.06)]",
        isSelected ? "border-orange-500 shadow-lg ring-2 ring-orange-500/20" : "border-slate-100 shadow-sm",
        selectable && "cursor-pointer"
      )}
    >
      {/* Selection Checkbox Overlay */}
      {selectable && (
        <div className="absolute top-4 left-4 z-10">
          <div className={cn(
            "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
            isSelected ? "bg-orange-500 border-orange-500 text-white" : "bg-white/80 border-white/40 group-hover:border-white/60"
          )}>
            {isSelected && <Square size={14} fill="currentColor" />}
          </div>
        </div>
      )}

      {/* Favorite Button Overlay */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={handleToggleSave}
          className={cn(
            "p-2 rounded-full backdrop-blur-md shadow-lg transition-all active:scale-90",
            isSaved ? "bg-white text-orange-500" : "bg-white/80 text-slate-300 hover:bg-white hover:text-slate-400"
          )}
        >
          {isSaved ? <BookmarkCheck size={20} fill="currentColor" /> : <Bookmark size={20} />}
        </button>
      </div>

      {/* Thumbnail */}
      <div className="relative aspect-[16/10] overflow-hidden m-2 rounded-2xl bg-orange-50">
        <img
          src={material.thumbnail || `https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80`}
          alt={material.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
        
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-orange-500 shadow-lg">
             <Play fill="currentColor" size={20} />
          </div>
        </div>
        
        {/* Stats on thumbnail */}
        <div className="absolute bottom-3 left-3 flex gap-1.5 translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <div className="flex items-center gap-1.2 bg-black/40 backdrop-blur-md px-2 py-0.8 rounded-full text-[9px] font-black text-white border border-white/20">
            <Eye size={10} className="text-blue-300" />
            {material.viewCount || 0}
          </div>
          <div className="flex items-center gap-1.2 bg-black/40 backdrop-blur-md px-2 py-0.8 rounded-full text-[9px] font-black text-white border border-white/20">
            <Heart size={10} fill="currentColor" className="text-pink-400" />
            {material.saveCount || 0}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-1 font-bold text-base text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-1">
          {material.title}
        </h3>
        
        <div className="flex items-center gap-2 text-slate-400 text-[10px] mb-6 font-bold">
          <div className={cn("px-2 py-0.5 rounded-md uppercase tracking-wider", config.bg, config.color)}>
            {config.label}
          </div>
          <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
          <span className="uppercase tracking-wider">{FIELD_LABELS[material.developmentField]}</span>
        </div>
        
        <button 
          onClick={handleOpen}
          className={cn(
            "w-full py-3 rounded-xl font-bold text-sm transition-all active:scale-95",
            isSaved 
              ? "bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-100" 
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          )}
        >
          Mở giảng dạy ngay
        </button>
      </div>
    </motion.div>
  );
}
