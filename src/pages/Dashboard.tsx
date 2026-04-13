import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Selection, 
  CircleNotch, 
  Info, 
  CheckCircle, 
  WarningCircle,
  Hash,
  ArrowCounterClockwise
} from '@phosphor-icons/react';
import { analyzeImage } from '../api';

interface ScanResult {
  bbox: { x1: number, y1: number, x2: number, y2: number };
  confidence: number;
  matched: boolean;
  student: any;
  match_confidence?: number;
}

export default function Dashboard() {
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<ScanResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const imgRef = useRef<HTMLImageElement>(null);
  const scrollRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const [imgDims, setImgDims] = useState({ width: 0, height: 0, naturalWidth: 0, naturalHeight: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageLoad = () => {
    if (imgRef.current) {
      setImgDims({
        width: imgRef.current.clientWidth,
        height: imgRef.current.clientHeight,
        naturalWidth: imgRef.current.naturalWidth,
        naturalHeight: imgRef.current.naturalHeight
      });
    }
  };

  useEffect(() => {
    window.addEventListener('resize', handleImageLoad);
    return () => window.removeEventListener('resize', handleImageLoad);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) processFile(selectedFile);
  };

  const processFile = (file: File) => {
    setFile(file);
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
    setResults([]);
    setSelectedIndex(null);
  };

  const resetAll = () => {
    setFile(null);
    setImage(null);
    setResults([]);
    setSelectedIndex(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startScan = async () => {
    if (!file) return;
    setIsScanning(true);
    try {
      const data = await analyzeImage(file);
      setResults(data.results);
      setTimeout(handleImageLoad, 100);
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const selectPersonnel = (index: number) => {
    setSelectedIndex(index);
    scrollRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-140px)] max-h-[850px]">
      {/* Left: Identification Workspace */}
      <div className="lg:col-span-8 flex flex-col gap-4 overflow-hidden">
        <div 
          className={`
            relative flex-1 rounded-card bg-surface border border-border overflow-hidden
            flex items-center justify-center transition-all duration-300
            ${isDragging ? 'border-primary bg-primary/[0.02]' : ''}
          `}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]); }}
        >
          {image ? (
            <div className="relative w-full h-full flex items-center justify-center p-4 bg-[#0a0c12]">
              <div className="relative max-h-full max-w-full flex items-center justify-center">
                <img 
                  ref={imgRef}
                  onLoad={handleImageLoad}
                  src={image} 
                  className="max-w-full max-h-[calc(100vh-280px)] object-contain rounded-sm border border-border/50 shadow-2xl" 
                />
                
                <AnimatePresence>
                  {!isScanning && results.length > 0 && imgDims.naturalWidth > 0 && (
                    <div 
                      className="absolute inset-0 pointer-events-auto"
                      onClick={(e) => { if (e.target === e.currentTarget) setSelectedIndex(null); }}
                    >
                      {results.map((res, i) => {
                        const scaleX = imgDims.width / imgDims.naturalWidth;
                        const scaleY = imgDims.height / imgDims.naturalHeight;
                        
                        const width = (res.bbox.x2 - res.bbox.x1) * scaleX;
                        const height = (res.bbox.y2 - res.bbox.y1) * scaleY;
                        const left = res.bbox.x1 * scaleX;
                        const top = res.bbox.y1 * scaleY;

                        const isActive = selectedIndex === i;
                        const anyActive = selectedIndex !== null;

                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ 
                              opacity: (!anyActive || isActive) ? 1 : 0,
                              scale: isActive ? 1.02 : 1,
                              zIndex: isActive ? 50 : 10
                            }}
                            onClick={(e) => { e.stopPropagation(); selectPersonnel(i); }}
                            className={`
                              absolute border-2 cursor-pointer transition-shadow
                              ${res.matched ? 'border-success' : 'border-danger'}
                              ${isActive ? 'shadow-[0_0_20px_rgba(79,142,247,0.5)] border-primary ring-2 ring-primary/20' : 'hover:ring-2 hover:ring-white/20 shadow-lg'}
                            `}
                            style={{ 
                              left, 
                              top, 
                              width, 
                              height,
                              visibility: (!anyActive || isActive) ? 'visible' : 'hidden'
                            }}
                          >
                            <div className={`
                              absolute -top-7 left-[-2px] px-2 py-0.5 whitespace-nowrap text-[10px] font-bold uppercase tracking-wider rounded-t-sm shadow-md transition-all
                              ${isActive ? 'bg-primary text-white' : res.matched ? 'bg-success text-white' : 'bg-danger text-white'}
                            `}>
                              {res.matched ? res.student.name : 'Unknown Personnel'}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {isScanning && (
                <motion.div 
                  initial={{ top: '0%' }}
                  animate={{ top: '100%' }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_#4F8EF7] pointer-events-none"
                />
              )}
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-4 cursor-pointer group"
            >
              <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center group-hover:bg-primary/20 transition-all">
                <Plus size={32} weight="duotone" className="text-text-muted group-hover:text-primary transition-colors" />
              </div>
              <div className="text-center">
                <p className="text-text-primary text-sm font-semibold">Select identification source</p>
                <p className="text-text-muted text-[10px] mt-1 font-bold uppercase tracking-widest">Single student or groups</p>
              </div>
            </div>
          )}
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
        </div>

        <div className="flex justify-between items-center bg-surface p-4 rounded-card border border-border shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest leading-none mb-1">Active File</span>
              <span className="text-sm font-medium truncate max-w-[180px]">{file ? file.name : 'No image loaded'}</span>
            </div>
            {results.length > 0 && (
              <button 
                onClick={resetAll}
                className="flex items-center gap-2 text-xs font-bold text-text-muted hover:text-danger transition-colors border-l border-border pl-6"
              >
                <ArrowCounterClockwise size={16} weight="bold" />
                Clear All
              </button>
            )}
          </div>
          <button 
            disabled={!file || isScanning}
            onClick={startScan}
            className={`
              px-10 py-3 rounded-button font-bold text-sm flex items-center gap-2 transition-all
              ${!file || isScanning 
                ? 'bg-border text-text-muted cursor-not-allowed opacity-50' 
                : 'bg-gradient-to-br from-primary to-[#3b7bd9] text-white hover:brightness-110 active:scale-[0.98] shadow-lg shadow-primary/20'}
            `}
          >
            {isScanning ? (
              <CircleNotch size={18} weight="bold" className="animate-spin" />
            ) : (
              <Selection size={18} weight="bold" />
            )}
            {isScanning ? 'Identifying...' : 'Identify Students'}
          </button>
        </div>
      </div>

      {/* Right: Identity List */}
      <div className="lg:col-span-4 flex flex-col gap-4 overflow-hidden">
        <div className="bg-surface rounded-card border border-border flex flex-col h-full overflow-hidden shadow-sm">
          <div className="p-4 border-b border-border flex items-center justify-between bg-background/50 shrink-0">
            <div className="flex items-center gap-2">
              <Info size={16} weight="bold" className="text-primary" />
              <h2 className="font-extrabold text-[10px] uppercase tracking-widest text-text-muted">Students Detected</h2>
            </div>
            {results.length > 0 && (
              <div className="px-2 py-0.5 rounded-sm bg-primary/10 text-primary text-[10px] font-black tracking-tighter">
                {results.length} INDIVIDUALS
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-background/20">
            {results.length > 0 ? (
              <motion.div 
                initial="hidden" animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                className="space-y-4"
              >
                {results.map((res, i) => (
                  <motion.div 
                    key={i}
                    ref={el => { scrollRefs.current[i] = el; }}
                    onClick={() => setSelectedIndex(i)}
                    variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                    className={`
                      p-4 rounded-card border transition-all relative overflow-hidden group cursor-pointer
                      ${selectedIndex === i ? 'ring-2 ring-primary border-primary bg-primary/[0.08]' : 'hover:bg-primary/[0.02]'}
                      ${res.matched 
                        ? 'border-success/30 bg-success/[0.04]' 
                        : 'border-danger/30 bg-danger/[0.04]'}
                    `}
                  >
                    <div className="flex items-start justify-between relative z-10">
                      <div className="flex items-center gap-3">
                        <div className={`
                          w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs
                          ${res.matched ? 'border-success text-success' : 'border-danger text-danger'}
                          ${selectedIndex === i ? 'bg-primary border-primary text-white' : ''}
                        `}>
                          {i + 1}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-text-primary tracking-tight">
                            {res.matched ? res.student.name : 'Unknown Identity'}
                          </p>
                          <p className={`text-[10px] font-bold uppercase tracking-wider ${res.matched ? 'text-primary' : 'text-danger opacity-70'}`}>
                            Roll Number: {res.matched ? res.student.roll_number : 'N/A'}
                          </p>
                        </div>
                      </div>
                      {res.matched ? (
                        <CheckCircle size={20} weight="fill" className="text-success" />
                      ) : (
                        <WarningCircle size={20} weight="fill" className="text-danger" />
                      )}
                    </div>

                    {res.matched && (
                      <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-border/40 relative z-10">
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Department</span>
                          <span className="text-xs font-medium text-text-primary">{res.student.department}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Batch</span>
                          <span className="text-xs font-medium text-text-primary">{res.student.batch}</span>
                        </div>
                      </div>
                    )}

                    <div className="mt-5 relative z-10">
                      <div className="flex justify-between text-[10px] font-bold text-text-muted mb-1.5 uppercase tracking-widest">
                        <span>{res.matched ? 'Identity Match Score' : 'Face Detection Score'}</span>
                        <span className={res.matched ? 'text-success' : 'text-danger'}>
                          {Math.round((res.match_confidence || res.confidence) * 100)}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-border/40 rounded-full overflow-hidden shadow-inner">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(res.match_confidence || res.confidence) * 100}%` }}
                          transition={{ duration: 1 }}
                          className={`h-full bg-gradient-to-r ${res.matched ? 'from-success/70 to-success' : 'from-danger/70 to-danger'}`}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center mt-20 opacity-20">
                <Selection size={48} weight="duotone" className="text-text-muted" />
                <p className="text-[10px] mt-6 font-black uppercase tracking-[0.3em] text-text-muted">
                  Awaiting Input
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
