import React, { useRef, useState, useEffect } from 'react';
import { 
  Undo2, 
  RotateCcw, 
  Trash2, 
  Download, 
  Eraser, 
  PenTool, 
  Maximize2,
  Grid,
  AlignLeft,
  SquareDot,
  SlashSquare
} from 'lucide-react';
import { PaperPattern } from '../types';

interface Stroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  isEraser: boolean;
}

interface HandwritingCanvasProps {
  paperPattern: PaperPattern;
  setPaperPattern: (pattern: PaperPattern) => void;
  // Expose container ref or element so we can grab the canvas from parent
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export const HandwritingCanvas: React.FC<HandwritingCanvasProps> = ({
  paperPattern,
  setPaperPattern,
  canvasRef
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [brushColor, setBrushColor] = useState<string>('#2d5a84'); // Prussian blue ink
  const [brushWidth, setBrushWidth] = useState<number>(3);
  const [isEraser, setIsEraser] = useState<boolean>(false);
  
  // Undo/Redo historical stacks
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[]>([]);
  
  // Track current stroke locally
  const currentStrokePoints = useRef<{ x: number; y: number }[]>([]);

  // Brush color options - gorgeous Natural Tones inks
  const colorOptions = [
    { value: '#3d3d3d', label: 'Carbone scuro' },
    { value: '#2d5a84', label: 'Inchiostro Blu' },
    { value: '#b45309', label: 'Ruggine Correzione' },
    { value: '#5a5a40', label: 'Esercizio Slava' },
    { value: '#78716c', label: 'Matita HB' },
  ];

  // Pen sizes
  const penSizes = [
    { size: 2, label: 'Sottile' },
    { size: 4, label: 'Medio' },
    { size: 7, label: 'Spesso' },
    { size: 12, label: 'Tratto Forte' },
  ];

  // Manage Canvas Resize and Retina support
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      // Save previous canvas content coordinates relative to size ratio if needed,
      // but drawing vectors are saved in absolute pixels, so we can just resize the canvas physical size
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height || 500;

      // Set canvas backing buffer size matching High DPI screen
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        redrawAll(ctx);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Quick delay to ensure container computed styled is set
    const timer = setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, [strokes, paperPattern]);

  // Redraw the entire canvas: backing pattern + all vector strokes
  const redrawAll = (ctx: CanvasRenderingContext2D) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width / (window.devicePixelRatio || 1);
    const height = canvas.height / (window.devicePixelRatio || 1);

    // 1. Clear bounding rect
    ctx.clearRect(0, 0, width, height);

    // 2. Draw active guidelines pattern (Propisi notebook grid etc.)
    drawPaperGuidelines(ctx, width, height);

    // 3. Draw saved lines
    strokes.forEach((stroke) => {
      if (stroke.points.length < 1) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.isEraser ? '#ffffff' : stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    });
  };

  // Canvas Grid & Notebook lines drawer directly into the backing context
  const drawPaperGuidelines = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (paperPattern === 'blank') return;

    ctx.save();
    
    if (paperPattern === 'lined') {
      // Clean horizontal lines in warm colors
      ctx.strokeStyle = '#e5e0d5';
      ctx.lineWidth = 1;
      const spacing = 32; // 2rem
      for (let y = spacing; y < height; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (paperPattern === 'grid') {
      // Cozy warm square grid
      ctx.strokeStyle = '#f0eae1';
      ctx.lineWidth = 1;
      const spacing = 28;
      for (let x = spacing; x < width; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = spacing; y < height; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (paperPattern === 'slanted') {
      // Ultimate Russian Cursive Propisi Practice!
      // Includes both horizontal writing guidelines and 75-degree slanted slots in Natural Tones.
      const rowHeight = 32;
      const slantAngle = 75; // standard Russian italic slope
      const slantSpacing = 48;

      ctx.strokeStyle = '#e5e0d5';
      ctx.lineWidth = 1;

      // 1. Draw horizontal rows
      for (let y = rowHeight; y < height; y += rowHeight) {
        ctx.beginPath();
        // Base line
        ctx.strokeStyle = '#e5e0d5';
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        // Helper dotted helper top line for letter heights (half-way)
        ctx.beginPath();
        ctx.strokeStyle = '#ebdcc3';
        ctx.setLineDash([2, 2]);
        ctx.moveTo(0, y - rowHeight / 2);
        ctx.lineTo(width, y - rowHeight / 2);
        ctx.stroke();
        ctx.setLineDash([]); // reset Dashing
      }

      // 2. Draw slanted guide lines
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(90, 90, 64, 0.15)'; // very subtle sage/olive slope helper
      ctx.lineWidth = 1;
      const radians = (slantAngle * Math.PI) / 180;
      const slopeFactor = Math.tan(radians);

      // We draw diagonal guide lines across x intervals
      for (let xOffset = -height / slopeFactor; xOffset < width; xOffset += slantSpacing) {
        ctx.beginPath();
        ctx.moveTo(xOffset, 0);
        ctx.lineTo(xOffset + height / slopeFactor, height);
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  // Helpers to fetch relative pointer positions
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    
    // Check if Touch Event
    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  // Drawing event handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    setIsDrawing(true);
    currentStrokePoints.current = [coords];

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.beginPath();
        ctx.strokeStyle = isEraser ? '#ffffff' : brushColor;
        ctx.lineWidth = brushWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(coords.x, coords.y);
      }
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    currentStrokePoints.current.push(coords);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
      }
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentStrokePoints.current.length > 0) {
      const newStroke: Stroke = {
        points: [...currentStrokePoints.current],
        color: brushColor,
        width: brushWidth,
        isEraser: isEraser
      };

      setStrokes([...strokes, newStroke]);
      // Clear redo stack on key strokes
      setRedoStack([]);
    }
    currentStrokePoints.current = [];
  };

  // Action Bar Tools
  const handleUndo = () => {
    if (strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    setRedoStack([last, ...redoStack]);
    setStrokes(strokes.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setStrokes([...strokes, next]);
    setRedoStack(redoStack.slice(1));
  };

  const handleClear = () => {
    setStrokes([]);
    setRedoStack([]);
  };

  const downloadCanvasImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // We want to download the current drawing.
    // Let's draw guidelines in the download as well if users want!
    // Export standard image
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `scrittura-cirillico-russa-${new Date().toISOString().split('T')[0]}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="w-full flex flex-col bg-white border border-[#ebdcc3] rounded-2xl shadow-xs overflow-hidden h-[540px]">
      
      {/* Canvas Controls Header */}
      <div className="bg-[#f5f2ed] border-b border-[#ebdcc3] p-3 flex flex-wrap items-center justify-between gap-3 select-none">
        
        {/* Brush vs Eraser and Thickness */}
        <div className="flex items-center gap-1 bg-[#e9e4db]/80 p-1 rounded-xl">
          <button
            onClick={() => setIsEraser(false)}
            className={`p-1.5 md:px-3 md:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              !isEraser 
                ? 'bg-white text-[#5a5a40] shadow-xs' 
                : 'text-[#6e685c] hover:text-[#3d3d3d]'
            }`}
            title="Penna per Scrivere"
          >
            <PenTool className="w-4 h-4 text-[#5a5a40]" />
            <span className="hidden md:inline">Penna</span>
          </button>
          <button
            onClick={() => setIsEraser(true)}
            className={`p-1.5 md:px-3 md:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              isEraser 
                ? 'bg-white text-rose-700 shadow-xs' 
                : 'text-[#6e685c] hover:text-[#3d3d3d]'
            }`}
            title="Gomma per Cancellare"
          >
            <Eraser className="w-4 h-4 text-rose-600" />
            <span className="hidden md:inline">Gomma</span>
          </button>
        </div>

        {/* Paper Background patterns */}
        <div className="flex items-center gap-1 bg-[#e9e4db]/80 p-1 rounded-xl">
          <button
            onClick={() => setPaperPattern('slanted')}
            className={`p-1.5 md:px-2.5 md:py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              paperPattern === 'slanted' ? 'bg-white text-[#5a5a40] shadow-xs' : 'text-[#6e685c]'
            }`}
            title="Righe Diagonali Corsivo (Propisi)"
          >
            <SlashSquare className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Guide Corsivo</span>
          </button>
          <button
            onClick={() => setPaperPattern('lined')}
            className={`p-1.5 md:px-2.5 md:py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              paperPattern === 'lined' ? 'bg-white text-[#5a5a40] shadow-xs' : 'text-[#6e685c]'
            }`}
            title="Foglio con Righe"
          >
            <AlignLeft className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Righe</span>
          </button>
          <button
            onClick={() => setPaperPattern('grid')}
            className={`p-1.5 md:px-2.5 md:py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              paperPattern === 'grid' ? 'bg-white text-[#5a5a40] shadow-xs' : 'text-[#6e685c]'
            }`}
            title="Foglio a Quadretti"
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Quadretti</span>
          </button>
          <button
            onClick={() => setPaperPattern('blank')}
            className={`p-1.5 md:px-2.5 md:py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              paperPattern === 'blank' ? 'bg-white text-[#5a5a40] shadow-xs' : 'text-[#6e685c]'
            }`}
            title="Foglio Bianco"
          >
            <SquareDot className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Bianco</span>
          </button>
        </div>

        {/* Undo/Redo/Reset Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="p-1.5 hover:bg-white/60 rounded-lg text-[#6e685c] hover:text-[#3d3d3d] disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
            title="Annulla ultimo tratto"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-1.5 hover:bg-white/60 rounded-lg text-[#6e685c] hover:text-[#3d3d3d] disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
            title="Ripristina tratto annullato"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleClear}
            disabled={strokes.length === 0}
            className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-lg disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
            title="Pulisci lavagna"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <div className="h-4 w-[1px] bg-[#ebdcc3] mx-1"></div>
          <button
            onClick={downloadCanvasImage}
            className="p-1.5 bg-[#e9e4db]/80 hover:bg-[#ebdcc3]/70 rounded-lg text-[#3d3d3d] transition-colors cursor-pointer"
            title="Scarica disegno come Immagine PNG"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub controls: brush width and color picking */}
      {!isEraser && (
        <div className="bg-[#fdfcf8] border-b border-[#e5e0d5] px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#3d3d3d] select-none">
          {/* Colors */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-[11px] text-[#8c867a] mr-1 uppercase tracking-tight">Inchiostro:</span>
            {colorOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setBrushColor(opt.value)}
                className={`w-5 h-5 rounded-full border border-slate-350 transition-all flex items-center justify-center cursor-pointer ${
                  brushColor === opt.value ? 'scale-120 ring-2 ring-[#5a5a40] ring-offset-1' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: opt.value }}
                title={opt.label}
              />
            ))}
          </div>

          {/* Width */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-[11px] text-[#8c867a] mr-1 uppercase tracking-tight font-sans">Spessore:</span>
            {penSizes.map((p) => (
              <button
                key={p.size}
                onClick={() => setBrushWidth(p.size)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all border cursor-pointer ${
                  brushWidth === p.size 
                    ? 'bg-[#5a5a40] text-white border-[#5a5a40]' 
                    : 'bg-white hover:bg-[#faf8f5] text-[#6e685c] border-[#e5e0d5]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Canvas workspace - styled according to paper pattern */}
      <div 
        ref={containerRef} 
        className="flex-1 w-full bg-slate-50 relative overflow-hidden"
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 block cursor-crosshair"
          style={{ background: '#ffffff' }}
        />
        
        {strokes.length === 0 && (
          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 pointer-events-none text-center select-none opacity-40">
            <p className="font-cursive-marck text-3xl text-[#5a5a40]/90 leading-snug">
              Scrivi a mano libera qui...
            </p>
            <p className="text-xs text-[#6e685c] font-sans mt-2 font-medium">
              Usa la penna, la tavoletta grafica o il mouse per fare pratica col corsivo russo (Прописи)
            </p>
          </div>
        )}
      </div>

      {/* Footer statistics info */}
      <div className="bg-[#f5f2ed] px-3 py-1.5 text-[10px] text-[#8c867a] font-mono flex items-center justify-between border-t border-[#ebdcc3] select-none">
        <span>STRUMENTO: {isEraser ? 'GOMMA' : `PENNA (${brushColor})`}</span>
        <span>TRATTI: {strokes.length}</span>
      </div>
    </div>
  );
};
