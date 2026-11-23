import { useState, useRef, useEffect, CSSProperties } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TextEditor, 
  TextEditorRef 
} from './components/TextEditor';
import { HandwritingCanvas } from './components/HandwritingCanvas';
import { VirtualKeyboard } from './components/VirtualKeyboard';
import { CursiveRussianReference } from './data/keyboard';
import { FontType, PaperPattern } from './types';
import { 
  Download, 
  FileText, 
  HelpCircle, 
  BookOpen, 
  Sparkles, 
  ChevronRight, 
  Columns, 
  Type, 
  PenTool, 
  BookMarked
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const colorCache = new Map<string, string>();
let canvas1x1: HTMLCanvasElement | null = null;
if (typeof document !== 'undefined') {
  try {
    canvas1x1 = document.createElement('canvas');
    canvas1x1.width = 1;
    canvas1x1.height = 1;
  } catch (e) {
    // Silence fallback
  }
}

function convertUnsupportedColorsToRgb(colorStr: string): string {
  if (!colorStr) return colorStr;
  const lowercase = colorStr.toLowerCase();
  if (!lowercase.includes('oklch') && !lowercase.includes('oklab') && !lowercase.includes('color-mix')) return colorStr;
  if (colorCache.has(colorStr)) return colorCache.get(colorStr)!;
  if (!canvas1x1) return colorStr;
  
  const ctx = canvas1x1.getContext('2d', { willReadFrequently: true });
  if (!ctx) return colorStr;
  
  try {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = colorStr;
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    const alpha = (data[3] / 255).toFixed(3);
    const rgbStr = `rgba(${data[0]}, ${data[1]}, ${data[2]}, ${alpha})`;
    colorCache.set(colorStr, rgbStr);
    return rgbStr;
  } catch (e) {
    return 'rgb(0, 0, 0)'; 
  }
}

export default function App() {
  const [text, setText] = useState<string>(
    "Привет! Как дела?\nСегодня я учусь писать в красивом русском курсиве.\n\nПрописи дают нам ровность и уверенность в письме."
  );
  
  const [activeFont, setActiveFont] = useState<FontType>('cursive-scholastic');
  const [paperPattern, setPaperPattern] = useState<PaperPattern>('slanted');
  const [fontSize, setFontSize] = useState<number>(28);
  const [isPhonetic, setIsPhonetic] = useState<boolean>(true);
  
  const [activeTab, setActiveTab] = useState<'split' | 'type-only' | 'write-only' | 'reference'>('split');
  const [selectedReferenceLetter, setSelectedReferenceLetter] = useState<typeof CursiveRussianReference[0]>(CursiveRussianReference[0]);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const [confirmAction, setConfirmAction] = useState<{
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
  };

  const textEditorRef = useRef<TextEditorRef>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const RussianExercises = [
    { 
      title: "Saluto Semplice", 
      phrase: "Привет, как тебя зовут?\nРад встрече с тобой!", 
      translation: "Ciao, come ti chiami? Felice di incontrarti!" 
    },
    { 
      title: "Esercizio Propisi Classico", 
      phrase: "Мама мыла раму.\nШила Саша шапку Саше.", 
      translation: "La mamma lavava la finestra. (Frase classica di scrittura russa)." 
    },
    { 
      title: "Aforisma sull'Apprendimento", 
      phrase: "Ученье — свет, а неученье — тьма.\nПовторенье — мать ученья.", 
      translation: "Lo studio è luce, l'ignoranza è oscurità. La ripetizione è madre dello studio." 
    },
    { 
      title: "Poesia Russa (Puskin)", 
      phrase: "Я вас любил: любовь еще, быть может,\nВ душе моей угасла не совсем;", 
      translation: "Vi ho amato: l'amore ancora, forse, non si è del tutto spento nella mia anima;" 
    }
  ];

  const handleLoadExercise = (phrase: string) => {
    setConfirmAction({
      message: "Vuoi davvero sostituire il testo attuale con questa frase di esercitazione?",
      onConfirm: () => {
        setText(phrase);
        triggerToast("Esercizio modello caricato con successo!");
      }
    });
  };

  const handleKeyPress = (char: string) => {
    if (textEditorRef.current) {
      textEditorRef.current.insertChar(char);
    } else {
      setText(prev => prev + char);
    }
  };

  const handleBackspace = () => {
    if (textEditorRef.current) {
      textEditorRef.current.backspace();
    } else {
      setText(prev => prev.slice(0, -1));
    }
  };

  const handleEnter = () => {
    if (textEditorRef.current) {
      textEditorRef.current.insertChar('\n');
    } else {
      setText(prev => prev + '\n');
    }
  };

  const handleSpace = () => {
    if (textEditorRef.current) {
      textEditorRef.current.insertChar(' ');
    } else {
      setText(prev => prev + ' ');
    }
  };

  const handleClear = () => {
    setConfirmAction({
      message: "Vuoi davvero cancellare tutto il testo dell'editor?",
      onConfirm: () => {
        setText('');
        triggerToast("Quaderno cancellato correttamente!");
      }
    });
  };

  const handleDownloadText = () => {
    if (!text) {
      triggerToast("Scrivi del testo nell'editor prima di esportarlo.");
      return;
    }
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `quaderno-cirillico-russo-${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleDownloadPDF = async () => {
    setIsExporting(true);
    try {
      const pdfWrapper = document.getElementById('temp-pdf-render');
      if (!pdfWrapper) {
        throw new Error("Render container not found");
      }

      const pdfHandwritingSection = document.getElementById('pdf-handwriting-section');
      const pdfHandwritingImg = document.getElementById('pdf-handwriting-image') as HTMLImageElement;
      
      if (canvasRef.current && pdfHandwritingSection && pdfHandwritingImg) {
        pdfHandwritingImg.src = canvasRef.current.toDataURL('image/png');
        pdfHandwritingSection.classList.remove('hidden');
      } else if (pdfHandwritingSection) {
        pdfHandwritingSection.classList.add('hidden');
      }

      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = function (elt, pseudoElt) {
        const style = originalGetComputedStyle(elt, pseudoElt);
        return new Proxy(style, {
          get(target, prop) {
            const val = Reflect.get(target, prop);
            if (typeof prop === 'string' && typeof val === 'string' && (val.includes('oklch') || val.includes('oklab') || val.includes('color-mix'))) {
              return convertUnsupportedColorsToRgb(val);
            }
            if (typeof val === 'function') {
              return val.bind(target);
            }
            return val;
          }
        });
      };

      let canvasCaptured;
      try {
        canvasCaptured = await html2canvas(pdfWrapper, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false
        });
      } finally {
        window.getComputedStyle = originalGetComputedStyle;
      }

      const imgData = canvasCaptured.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pdfWidth;
      const imgHeight = (canvasCaptured.height * pdfWidth) / canvasCaptured.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`quaderno-cirillico-russo-propisi-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error(err);
      triggerToast("Si è verificato un errore durante la generazione del file PDF. Riprova.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#cfd6df] text-[#111111] font-sans pb-16 relative">
      
      {/* Offscreen Print-Safe A4 PDF Export Slate Container */}
      <div 
        id="temp-pdf-render" 
        className="fixed pointer-events-none w-[794px] min-h-[1123px] bg-white text-slate-900 p-12 flex flex-col justify-between border border-slate-300"
        style={{ left: '-10000px', top: '0', fontFamily: "'Manrope', sans-serif", zIndex: -9999 }}
      >
        <div>
          <div className="border-b-2 border-slate-400 pb-4 mb-6 flex justify-between items-center text-xs font-mono uppercase text-slate-700">
            <div>
              <p className="font-bold text-slate-900 text-sm">ПРОПИСИ • КУРСИВНАЯ ТЕТРАДЬ</p>
              <p className="mt-0.5">Esercizi di Calligrafia Cirillica Russa</p>
            </div>
            <div className="text-right">
              <p>DATA: {new Date().toLocaleDateString('it-IT')}</p>
              <p className="mt-0.5">Editor Scrittura & Disegno A Mano</p>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">1. Testo Digitato (Stampatello o Corsivo)</h3>
            {(() => {
              const gridCell = Math.max(15, Math.round((fontSize * 1.85) / 2));
              const rowHeight = gridCell * 2;
              const padTop = Math.max(8, Math.round(0.5 * rowHeight - 0.24 * fontSize));
              const pdfPaperStyle: CSSProperties = {
                fontFamily: activeFont === 'sans' ? 'Manrope' : 'Marck Script',
                fontSize: `${fontSize}px`,
                lineHeight: `${rowHeight}px`,
                paddingTop: `${padTop}px`,
                paddingBottom: '24px',
                paddingLeft: '24px',
                paddingRight: '24px',
                color: '#111111',
                backgroundColor: '#ffffff',
                backgroundPosition: paperPattern === 'grid' ? '24px -1px' : '0 0',
                ...(paperPattern === 'lined'
                  ? {
                      backgroundSize: `100% ${rowHeight}px`,
                      backgroundImage: `linear-gradient(to bottom, transparent ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight}px)`,
                    }
                  : paperPattern === 'grid'
                  ? {
                      backgroundSize: `${gridCell}px ${gridCell}px`,
                      backgroundImage: `linear-gradient(to right, rgba(100, 116, 139, 0.20) 1px, transparent 1px), linear-gradient(to bottom, rgba(100, 116, 139, 0.24) 1px, transparent 1px)`,
                    }
                  : paperPattern === 'slanted'
                  ? {
                      backgroundSize: `100% ${rowHeight}px, 100% 100%`,
                      backgroundImage: `linear-gradient(to bottom, transparent ${gridCell - 1}px, rgba(100, 116, 139, 0.14) ${gridCell - 1}px, rgba(100, 116, 139, 0.14) ${gridCell}px, transparent ${gridCell}px, transparent ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight}px), repeating-linear-gradient(105deg, transparent 0px, transparent 43px, rgba(29, 78, 216, 0.14) 43px, rgba(29, 78, 216, 0.14) 44px)`,
                    }
                  : {}),
              };
              return (
                <div
                  lang="ru"
                  className={`border border-slate-300 rounded-xl whitespace-pre-wrap ${activeFont !== 'sans' ? 'italic' : ''}`}
                  style={pdfPaperStyle}
                >
                  {text || "Nessun testo digitato."}
                </div>
              );
            })()}
          </div>

          <div id="pdf-handwriting-section" className="hidden">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">2. Esercizio di Scrittura Libera a Mano</h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden bg-[#faf8f5] p-2">
              <img 
                id="pdf-handwriting-image"
                src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" 
                alt="Scrittura a mano" 
                className="w-full h-auto max-h-[420px] object-contain block mx-auto"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-300 pt-4 text-center text-xs font-mono text-slate-600">
          <p>Generato tramite Russian Cyrillic Handwriting Editor - Esercizi di Calligrafia su Righe Diagonali 75°</p>
        </div>
      </div>

      {/* Darker Top Header */}
      <header className="bg-[#1e293b] text-[#e2e8f0] border-b-[3px] border-[#0f172a] sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3.5 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-[#b45309] rounded-lg flex items-center justify-center text-xl font-extrabold text-[#fef3c7] border border-[#f59e0b]/60">
              Ру
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#e2e8f0] tracking-tight font-sans whitespace-nowrap">
              Родная Речь · Corsivo Cirillico
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={handleDownloadText}
              disabled={!text}
              className="px-4 py-2 bg-[#ebe8e1] hover:bg-[#fde68a] disabled:opacity-45 text-[#111111] rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors border border-[#0f172a] whitespace-nowrap shrink-0"
              title="Esporta il testo digitato in formato TXT"
            >
              <FileText className="w-4 h-4 text-[#1d4ed8]" />
              <span>Salva Testo (.txt)</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className={`px-4 py-2 bg-[#0f766e] hover:bg-[#b45309] disabled:bg-teal-800/60 text-[#f1f5f9] rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors border border-[#0f172a] whitespace-nowrap shrink-0 ${
                isExporting ? 'animate-pulse' : ''
              }`}
              title="Salva un documento PDF stampabile con righe inclinate, testo ed esercizio manuale"
            >
              <Download className="w-4 h-4 text-[#f1f5f9]" />
              <span>{isExporting ? 'Generazione PDF...' : 'Esporta PDF (.pdf)'}</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Workspace on Light Grey Base */}
      <main className="max-w-7xl mx-auto px-4 mt-6 sm:px-6 lg:px-8">
        
        {/* Menu 1: Slightly Darker Slate Navigation Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b-2 border-[#64748b] pb-4 mb-6 select-none">
          
          <div className="flex bg-[#64748b] p-1.5 rounded-xl border-2 border-[#334155] gap-1.5 w-full md:w-auto overflow-x-auto shadow-sm">
            <button
              onClick={() => setActiveTab('split')}
              className={`px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors flex-1 md:flex-initial whitespace-nowrap shrink-0 ${
                activeTab === 'split' 
                  ? 'bg-[#1e3a8a] text-[#f1f5f9] border border-[#0f172a] shadow-xs' 
                  : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a] border border-[#334155]'
              }`}
            >
              <Columns className="w-4 h-4" />
              <span>Doppio Esercitante</span>
            </button>

            <button
              onClick={() => setActiveTab('type-only')}
              className={`px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors flex-1 md:flex-initial whitespace-nowrap shrink-0 ${
                activeTab === 'type-only'
                  ? 'bg-[#1e3a8a] text-[#f1f5f9] border border-[#0f172a] shadow-xs' 
                  : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a] border border-[#334155]'
              }`}
            >
              <Type className="w-4 h-4" />
              <span>Solo Tastiera ed Editor</span>
            </button>

            <button
              onClick={() => setActiveTab('write-only')}
              className={`px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors flex-1 md:flex-initial whitespace-nowrap shrink-0 ${
                activeTab === 'write-only'
                  ? 'bg-[#1e3a8a] text-[#f1f5f9] border border-[#0f172a] shadow-xs' 
                  : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a] border border-[#334155]'
              }`}
            >
              <PenTool className="w-4 h-4" />
              <span>Solo Scrittura a Mano</span>
            </button>

            <button
              onClick={() => setActiveTab('reference')}
              className={`px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors flex-1 md:flex-initial whitespace-nowrap shrink-0 ${
                activeTab === 'reference'
                  ? 'bg-[#1e3a8a] text-[#f1f5f9] border border-[#0f172a] shadow-xs' 
                  : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a] border border-[#334155]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Studio Alfabeto Corsivo</span>
            </button>
          </div>

          <div className="text-sm font-bold text-[#e2e8f0] hidden lg:block bg-[#475569] px-4 py-2.5 rounded-xl border-2 border-[#334155]">
            Quaderno Propisi · Righe inclinate a 75°
          </div>

        </div>

        {/* Main Interactive Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.15 }}
          >
            {/* STUDY REFERENCE CHART PANEL */}
            {activeTab === 'reference' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Cyrillic Letters list */}
                <div className="lg:col-span-2 bg-[#475569] border-[3px] border-[#1e293b] rounded-xl p-6 shadow-md text-[#e2e8f0]">
                  <div className="mb-5">
                    <h2 className="text-lg font-extrabold text-[#f1f5f9] mb-1.5 flex items-center gap-2">
                      <BookMarked className="w-5 h-5 text-[#fde68a]" />
                      Tavola di Riferimento: Stampatello vs Corsivo
                    </h2>
                    <p className="text-sm sm:text-[15px] text-[#e2e8f0] font-medium leading-relaxed">
                      I caratteri russi in corsivo differiscono notevolmente dallo stampatello. Seleziona ciascuno dei 33 caratteri per esaminarne i dettagli e le differenze grafiche rispetto all'alfabeto latino.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                    {CursiveRussianReference.map((item, index) => {
                      const isSelected = selectedReferenceLetter.upper === item.upper;
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedReferenceLetter(item)}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isSelected 
                              ? 'bg-[#fde68a] border-[#b45309] text-[#111111] shadow-sm' 
                              : 'bg-[#faf8f5] border-[#1e293b] hover:bg-[#cbe0dc] hover:border-[#0f766e] text-[#111111]'
                          }`}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-mono font-bold uppercase tracking-wide text-slate-700 mb-1">
                              {item.translit}
                            </span>
                            <span className="text-xl font-extrabold font-sans text-[#111111]">
                              {item.upper} {item.lower}
                            </span>
                          </div>
                          <span 
                            lang="ru" 
                            className={`text-3xl text-[#1d4ed8] font-bold min-h-[36px] flex items-center justify-center ${
                              activeFont === 'sans' ? 'font-sans' : 'font-cursive-scholastic italic'
                            }`}
                          >
                            {item.upper} {item.lower}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Letter detail pane */}
                <div className="bg-[#cbe0dc] border-[3px] border-[#0f766e] rounded-xl p-6 shadow-md flex flex-col justify-between text-[#111111]">
                  <div>
                    <div className="flex items-center justify-between text-sm text-[#134e4a] font-extrabold mb-4">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#0f766e]" /> Dettaglio Lettera
                      </span>
                      <span className="font-mono text-xs bg-[#faf8f5] border border-[#0f766e] text-[#111111] px-2.5 py-1 rounded-md font-bold">
                        {selectedReferenceLetter.translit}
                      </span>
                    </div>

                    <div className="bg-[#faf8f5] rounded-xl p-6 border-2 border-[#1e293b] text-center mb-6">
                      <div className="flex items-center justify-around gap-4 my-2">
                        <div className="flex flex-col items-center">
                          <span className="text-4xl font-extrabold text-[#111111] font-sans">
                            {selectedReferenceLetter.upper} {selectedReferenceLetter.lower}
                          </span>
                          <span className="text-xs text-slate-700 font-mono font-bold mt-2 uppercase tracking-wider">A Stampa</span>
                        </div>
                        
                        <div className="text-slate-600 text-2xl font-mono font-bold">➔</div>

                        <div className="flex flex-col items-center">
                          <span 
                            lang="ru"
                            className={`text-6xl text-[#1d4ed8] ${
                              activeFont === 'sans' ? 'font-sans font-bold' : 'font-cursive-scholastic italic'
                            }`}
                          >
                            {selectedReferenceLetter.upper} {selectedReferenceLetter.lower}
                          </span>
                          <span className="text-xs text-slate-700 font-mono font-bold mt-2 uppercase tracking-wider">In Corsivo</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-extrabold text-[#134e4a] uppercase tracking-wide mb-1.5">Come si scrive</h4>
                        <p className="text-[15px] text-[#111111] font-medium leading-relaxed font-sans">
                          {selectedReferenceLetter.desc}
                        </p>
                      </div>

                      <div className="bg-[#faf8f5] p-4 rounded-xl border border-[#0f766e]">
                        <h4 className="text-sm font-extrabold text-[#0f766e] mb-1">
                          Consiglio per la Calligrafia
                        </h4>
                        <p className="text-sm text-[#111111] font-medium leading-relaxed">
                          Seleziona la scheda <strong className="font-bold">Solo Scrittura a Mano</strong> e traccia la lettera seguendo le righe inclinate a 75° (corsivo scolastico).
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => handleKeyPress(selectedReferenceLetter.upper)}
                        className="py-2.5 px-4 bg-[#0f766e] hover:bg-[#b45309] text-[#f1f5f9] rounded-lg text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors border border-[#0f172a]"
                        title={`Inserisce "${selectedReferenceLetter.upper}"`}
                      >
                        <span>Inserisci "{selectedReferenceLetter.upper}"</span>
                      </button>
                      <button
                        onClick={() => handleKeyPress(selectedReferenceLetter.lower)}
                        className="py-2.5 px-4 bg-[#faf8f5] hover:bg-[#fde68a] text-[#111111] rounded-lg text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors border border-[#0f172a]"
                        title={`Inserisce "${selectedReferenceLetter.lower}"`}
                      >
                        <span>Inserisci "{selectedReferenceLetter.lower}"</span>
                      </button>
                    </div>
                    <p className="text-xs text-center text-[#134e4a] font-bold">
                      Inserisce il carattere nel quaderno di digitazione
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* SPLIT SCREEN PRESET WORKSPACE */}
            {activeTab === 'split' && (
              <div className="flex flex-col gap-6">
                
                {/* Menu 2: Different-colored Guided Exercises Bar (Mineral Sage-Teal) */}
                <div className="bg-[#cbe0dc] border-2 border-[#0f766e] rounded-xl p-4 sm:p-5 shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-[#134e4a] mb-0.5">
                      Esercizio Pratico Guidato
                    </h2>
                    <p className="text-sm text-[#1e293b] font-semibold">
                      Scegli una frase modello da caricare nell'editor per esercitarti nella lettura e copia a mano:
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {RussianExercises.map((e, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleLoadExercise(e.phrase)}
                        className="px-3.5 py-2 bg-[#faf8f5] border border-[#0f766e] hover:bg-[#0f766e] hover:text-[#f1f5f9] hover:border-[#0f172a] text-[#111111] rounded-lg text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 group"
                        title={e.translation}
                      >
                        <ChevronRight className="w-4 h-4 text-[#0f766e] group-hover:text-[#fde68a]" />
                        <span>{e.title}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  
                  {/* Left panel: Text Editor */}
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between px-3 py-2 bg-[#334155] border-2 border-[#1e293b] rounded-lg select-none">
                      <span className="text-sm font-extrabold uppercase tracking-wide text-[#f1f5f9]">
                        1. Quaderno di Digitazione
                      </span>
                      <span className="text-sm text-[#fde68a] font-semibold">
                        Stampatello / Corsivo
                      </span>
                    </div>
                    
                    <TextEditor
                      ref={textEditorRef}
                      text={text}
                      setText={setText}
                      activeFont={activeFont}
                      setActiveFont={setActiveFont}
                      paperPattern={paperPattern}
                      setPaperPattern={setPaperPattern}
                      fontSize={fontSize}
                      setFontSize={setFontSize}
                      isPhonetic={isPhonetic}
                      setIsPhonetic={setIsPhonetic}
                    />
                  </div>

                  {/* Right panel: Digital freehand handwriting slate */}
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between px-3 py-2 bg-[#334155] border-2 border-[#1e293b] rounded-lg select-none">
                      <span className="text-sm font-extrabold uppercase tracking-wide text-[#f1f5f9]">
                        2. Lavagna di Scrittura a Mano (Propisi)
                      </span>
                      <span className="text-sm text-[#fde68a] font-semibold">
                        Traccia a mano libera
                      </span>
                    </div>

                    <HandwritingCanvas
                      paperPattern={paperPattern}
                      setPaperPattern={setPaperPattern}
                      canvasRef={canvasRef}
                    />
                  </div>

                </div>

                {/* Bottom onscreen virtual keyboard */}
                <div className="mt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-3 py-2 bg-[#334155] border-2 border-[#1e293b] rounded-lg select-none">
                    <span className="text-sm font-extrabold uppercase tracking-wide text-[#f1f5f9]">
                      Tastiera Virtuale Cirillica (ЙЦУКЕН)
                    </span>
                    <span className="text-sm text-[#fde68a] font-semibold">
                      Inserimento rapido senza tastiera russa fisica
                    </span>
                  </div>
                  <VirtualKeyboard
                    onKeyPress={handleKeyPress}
                    onBackspace={handleBackspace}
                    onEnter={handleEnter}
                    onSpace={handleSpace}
                    onClear={handleClear}
                    isCursiveMode={activeFont !== 'sans'}
                  />
                </div>

              </div>
            )}

            {/* TYPING ONLY PRESET WORKSPACE */}
            {activeTab === 'type-only' && (
              <div className="flex flex-col gap-6">
                
                <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
                  <div className="flex items-center justify-between px-3 py-2 bg-[#334155] border-2 border-[#1e293b] rounded-lg select-none">
                    <span className="text-base font-extrabold uppercase tracking-wide text-[#f1f5f9]">
                      Quaderno di Digitazione (Schermo Intero)
                    </span>
                  </div>
                  
                  <TextEditor
                    ref={textEditorRef}
                    text={text}
                    setText={setText}
                    activeFont={activeFont}
                    setActiveFont={setActiveFont}
                    paperPattern={paperPattern}
                    setPaperPattern={setPaperPattern}
                    fontSize={fontSize}
                    setFontSize={setFontSize}
                    isPhonetic={isPhonetic}
                    setIsPhonetic={setIsPhonetic}
                  />

                  <div className="mt-2">
                    <VirtualKeyboard
                      onKeyPress={handleKeyPress}
                      onBackspace={handleBackspace}
                      onEnter={handleEnter}
                      onSpace={handleSpace}
                      onClear={handleClear}
                      isCursiveMode={activeFont !== 'sans'}
                    />
                  </div>
                </div>

              </div>
            )}

            {/* WRITE ONLY PRESET WORKSPACE */}
            {activeTab === 'write-only' && (
              <div className="flex flex-col gap-6">
                
                <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
                  <div className="flex items-center justify-between px-3 py-2 bg-[#334155] border-2 border-[#1e293b] rounded-lg select-none">
                    <span className="text-base font-extrabold uppercase tracking-wide text-[#f1f5f9]">
                      Esercitazione di Calligrafia e Tratti (Schermo Intero)
                    </span>
                  </div>

                  <HandwritingCanvas
                    paperPattern={paperPattern}
                    setPaperPattern={setPaperPattern}
                    canvasRef={canvasRef}
                  />

                  <div className="bg-[#cbe0dc] border-2 border-[#0f766e] rounded-xl p-5 text-[15px] leading-relaxed text-[#111111] shadow-md">
                    <h4 className="font-extrabold text-[#134e4a] mb-1.5">Istruzioni per la calligrafia in corsivo (Прописи)</h4>
                    <p className="font-medium text-[#111111]">
                      Attiva il modello <strong className="text-[#0f766e] font-bold">"Guide"</strong> per mostrare sullo sfondo le linee diagonali inclinate a 75°. I caratteri cirillici in corsivo, come <code className="text-[#1d4ed8] font-cursive-scholastic italic text-2xl px-1 font-bold">ж</code>, <code className="text-[#1d4ed8] font-cursive-scholastic italic text-2xl px-1 font-bold">д</code> e <code className="text-[#1d4ed8] font-cursive-scholastic italic text-2xl px-1 font-bold">т</code>, devono seguire parallelamente queste linee guida.
                    </p>
                  </div>
                </div>

              </div>
            )}

          </motion.div>
        </AnimatePresence>

      </main>

      {/* Custom Confirmation Dialog Modal */}
      <AnimatePresence>
        {confirmAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#faf8f5] border-[3px] border-[#1e293b] rounded-2xl p-6 shadow-2xl max-w-md w-full text-center text-[#111111]"
            >
              <div className="w-12 h-12 bg-[#cbe0dc] border-2 border-[#0f766e] rounded-full flex items-center justify-center mx-auto mb-4">
                <HelpCircle className="w-6 h-6 text-[#0f766e]" />
              </div>
              <h3 className="text-base font-extrabold text-[#111111] mb-2">Richiesta di Conferma</h3>
              <p className="text-sm text-slate-800 font-medium mb-6 leading-relaxed">
                {confirmAction.message}
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setConfirmAction(null)}
                  className="px-4 py-2.5 rounded-lg text-sm font-bold bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a] border border-[#1e293b] cursor-pointer transition-colors"
                >
                  Annulla
                </button>
                <button
                  onClick={() => {
                    confirmAction.onConfirm();
                    setConfirmAction(null);
                  }}
                  className="px-4 py-2.5 rounded-lg text-sm font-bold bg-[#0f766e] text-[#f1f5f9] hover:bg-[#b45309] border border-[#0f172a] cursor-pointer transition-colors"
                >
                  Conferma
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating alert toast */}
      <AnimatePresence>
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="bg-[#1e293b] text-[#f1f5f9] text-sm px-4 py-3 rounded-xl shadow-xl border-2 border-[#f59e0b] font-bold flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#fde68a] fill-[#fde68a]" />
              <span>{toastMessage}</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
