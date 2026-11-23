import React, { useRef, useState, useEffect } from 'react';
import { 
  Undo2, 
  RotateCcw, 
  Trash2, 
  Download, 
  Eraser, 
  PenTool, 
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
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const PAPER_BG = '#faf8f5';

export const HandwritingCanvas: React.FC<HandwritingCanvasProps> = ({
  paperPattern,
  setPaperPattern,
  canvasRef
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [brushColor, setBrushColor] = useState<string>('#111111');
  const [brushWidth, setBrushWidth] = useState<number>(4);
  const [isEraser, setIsEraser] = useState<boolean>(false);
  
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[]>([]);
  const currentStrokePoints = useRef<{ x: number; y: number }[]>([]);

  const colorOptions = [
    { value: '#111111', label: 'Inchiostro Nero' },
    { value: '#1e3a8a', label: 'Inchiostro Blu Prussia' },
    { value: '#b91c1c', label: 'Rosso Correzione' },
    { value: '#047857', label: 'Verde Smeraldo' },
    { value: '#4b5563', label: 'Matita Grafite' },
  ];

  const penSizes = [
    { size: 2, label: 'Sottile' },
    { size: 4, label: 'Medio' },
    { size: 7, label: 'Spesso' },
    { size: 12, label: 'Largo' },
  ];

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height || 500;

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
    const timer = setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, [strokes, paperPattern]);

  const redrawAll = (ctx: CanvasRenderingContext2D) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width / (window.devicePixelRatio || 1);
    const height = canvas.height / (window.devicePixelRatio || 1);

    ctx.fillStyle = PAPER_BG;
    ctx.fillRect(0, 0, width, height);

    drawPaperGuidelines(ctx, width, height);

    strokes.forEach((stroke) => {
      if (stroke.points.length < 1) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.isEraser ? PAPER_BG : stroke.color;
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

  const drawPaperGuidelines = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (paperPattern === 'blank') return;

    ctx.save();
    
    if (paperPattern === 'lined') {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      const spacing = 40;
      for (let y = spacing; y < height; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (paperPattern === 'grid') {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      const spacing = 32;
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
      const rowHeight = 40;
      const slantAngle = 75;
      const slantSpacing = 52;

      for (let y = rowHeight; y < height; y += rowHeight) {
        ctx.beginPath();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = '#94a3b8';
        ctx.setLineDash([3, 3]);
        ctx.moveTo(0, y - rowHeight / 2);
        ctx.lineTo(width, y - rowHeight / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.strokeStyle = 'rgba(29, 78, 216, 0.28)';
      ctx.lineWidth = 1;
      const radians = (slantAngle * Math.PI) / 180;
      const slopeFactor = Math.tan(radians);

      for (let xOffset = -height / slopeFactor; xOffset < width; xOffset += slantSpacing) {
        ctx.beginPath();
        ctx.moveTo(xOffset, 0);
        ctx.lineTo(xOffset + height / slopeFactor, height);
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    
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
        ctx.strokeStyle = isEraser ? PAPER_BG : brushColor;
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
      setRedoStack([]);
    }
    currentStrokePoints.current = [];
  };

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
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `scrittura-cirillico-russa-${new Date().toISOString().split('T')[0]}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="w-full flex flex-col bg-[#334155] border-[3px] border-[#1e293b] rounded-xl shadow-lg overflow-hidden h-[560px]">
      
      {/* Dark Charcoal Canvas Controls Header */}
      <div className="bg-[#334155] border-b-2 border-[#1e293b] p-3 flex flex-wrap items-center justify-between gap-2.5 select-none">
        
        {/* Brush vs Eraser */}
        <div className="flex items-center gap-1 bg-[#1e293b] p-1 rounded-lg border border-[#0f172a]">
          <button
            onClick={() => setIsEraser(false)}
            className={`px-3 py-2 rounded-md text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              !isEraser 
                ? 'bg-[#0f766e] text-[#f1f5f9] shadow-xs' 
                : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Penna per Scrivere"
          >
            <PenTool className="w-4 h-4" />
            <span>Penna</span>
          </button>
          <button
            onClick={() => setIsEraser(true)}
            className={`px-3 py-2 rounded-md text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              isEraser 
                ? 'bg-rose-700 text-[#f1f5f9] shadow-xs' 
                : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Gomma per Cancellare"
          >
            <Eraser className="w-4 h-4" />
            <span>Gomma</span>
          </button>
        </div>

        {/* Paper Background patterns */}
        <div className="flex items-center gap-1 bg-[#1e293b] p-1 rounded-lg border border-[#0f172a]">
          <button
            onClick={() => setPaperPattern('slanted')}
            className={`px-2.5 py-2 rounded-md text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              paperPattern === 'slanted' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Righe Diagonali Corsivo (Propisi)"
          >
            <SlashSquare className="w-4 h-4" />
            <span className="hidden xl:inline">Guide</span>
          </button>
          <button
            onClick={() => setPaperPattern('lined')}
            className={`px-2.5 py-2 rounded-md text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              paperPattern === 'lined' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Foglio con Righe"
          >
            <AlignLeft className="w-4 h-4" />
            <span className="hidden xl:inline">Righe</span>
          </button>
          <button
            onClick={() => setPaperPattern('grid')}
            className={`px-2.5 py-2 rounded-md text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              paperPattern === 'grid' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Foglio a Quadretti"
          >
            <Grid className="w-4 h-4" />
            <span className="hidden xl:inline">Quadretti</span>
          </button>
          <button
            onClick={() => setPaperPattern('blank')}
            className={`px-2.5 py-2 rounded-md text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              paperPattern === 'blank' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Foglio Bianco"
          >
            <SquareDot className="w-4 h-4" />
            <span className="hidden xl:inline">Bianco</span>
          </button>
        </div>

        {/* Undo/Redo/Reset Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="p-2 bg-[#ebe8e1] hover:bg-[#fde68a] border border-[#0f172a] rounded-lg text-[#111111] disabled:opacity-40 transition-colors cursor-pointer"
            title="Annulla ultimo tratto"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-2 bg-[#ebe8e1] hover:bg-[#fde68a] border border-[#0f172a] rounded-lg text-[#111111] disabled:opacity-40 transition-colors cursor-pointer"
            title="Ripristina tratto annullato"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleClear}
            disabled={strokes.length === 0}
            className="p-2 bg-[#ebe8e1] hover:bg-rose-700 hover:text-[#f1f5f9] border border-[#0f172a] text-rose-700 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            title="Pulisci lavagna"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={downloadCanvasImage}
            className="p-2 bg-[#0f766e] hover:bg-[#b45309] text-[#f1f5f9] border border-[#0f172a] rounded-lg transition-colors cursor-pointer"
            title="Scarica disegno come Immagine PNG"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Distinct Slate Sub-bar */}
      {!isEraser && (
        <div className="bg-[#475569] border-b-2 border-[#1e293b] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#e2e8f0] select-none">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-bold text-xs text-[#f1f5f9] mr-1 uppercase tracking-wide">Inchiostro:</span>
            {colorOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setBrushColor(opt.value)}
                className={`w-6 h-6 rounded-full border-2 border-[#faf8f5] shadow-xs transition-transform flex items-center justify-center cursor-pointer ${
                  brushColor === opt.value ? 'scale-115 ring-2 ring-[#fde68a] ring-offset-2 ring-offset-[#475569]' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: opt.value }}
                title={opt.label}
                aria-label={opt.label}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-xs text-[#f1f5f9] mr-1 uppercase tracking-wide">Tratto:</span>
            {penSizes.map((p) => (
              <button
                key={p.size}
                onClick={() => setBrushWidth(p.size)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
                  brushWidth === p.size 
                    ? 'bg-[#0f766e] text-[#f1f5f9] border-[#0f172a]' 
                    : 'bg-[#ebe8e1] hover:bg-[#fde68a] text-[#111111] border-[#0f172a]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Natural White Paper Canvas */}
      <div 
        ref={containerRef} 
        className="flex-1 w-full bg-[#faf8f5] relative overflow-hidden"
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
          style={{ background: PAPER_BG }}
        />
        
        {strokes.length === 0 && (
          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 pointer-events-none text-center select-none">
            <p className="font-cursive-marck text-4xl text-slate-800/75 leading-snug">
              Scrivi a mano libera qui...
            </p>
            <p className="text-sm text-slate-700 font-sans mt-2 font-semibold">
              Usa il mouse, il dito o la penna grafica sulle guide inclinate a 75°
            </p>
          </div>
        )}
      </div>

      {/* Dark Charcoal Footer */}
      <div className="bg-[#334155] px-4 py-2 text-xs sm:text-sm text-[#e2e8f0] font-mono font-bold flex items-center justify-between border-t-2 border-[#1e293b] select-none tabular-nums">
        <span>STRUMENTO: {isEraser ? 'GOMMA' : 'PENNA'}</span>
        <span>TRATTI: {strokes.length}</span>
      </div>
    </div>
  );
};
