import { useState, useRef, useEffect } from 'react';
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
  Globe, 
  Activity, 
  ChevronRight, 
  Check, 
  Columns, 
  Type, 
  PenTool, 
  Undo,
  BookMarked
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// Helper to dynamically convert modern CSS formats (oklch, oklab, color-mix) into safe sRGB (rgb/rgba) values,
// resolving html2canvas's "unsupported color function" crashes in modern browsers using Tailwind CSS v4.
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
  const [fontSize, setFontSize] = useState<number>(24);
  const [isPhonetic, setIsPhonetic] = useState<boolean>(true);
  
  // App views: 'split' | 'type-only' | 'write-only' | 'reference'
  const [activeTab, setActiveTab] = useState<'split' | 'type-only' | 'write-only' | 'reference'>('split');
  const [selectedReferenceLetter, setSelectedReferenceLetter] = useState<typeof CursiveRussianReference[0]>(CursiveRussianReference[0]);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Custom alert and confirmation modal states to prevent iframe "allow-modals" block:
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

  // References to trigger DOM actions or capture Canvas
  const textEditorRef = useRef<TextEditorRef>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Ready-to-use sample exercises for learning Cyrillic
  const RussianExercises = [
    { 
      title: "Saluto Semplice", 
      phrase: "Привет, как тебя зовут?\nРад встрече с тобой!", 
      translation: "Ciao, come ti chiami? Felice di incontrarti!" 
    },
    { 
      title: "Esercizio Propisi classico", 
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

  // Load sample texts inside the editor
  const handleLoadExercise = (phrase: string) => {
    setConfirmAction({
      message: "Vuoi davvero sostituire il testo attuale con questa frase di esercitazione?",
      onConfirm: () => {
        setText(phrase);
        triggerToast("Esercizio modello caricato con successo!");
      }
    });
  };

  // Actions: Virt keyboard routing to the Text Editor input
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

  // Export: Simple Text (.txt) Download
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

  // High-fidelity Combined PDF Export:
  // Dynamically captures the real fonts, rulers, typed text, AND free-hand canvas, merging them into a single printable document!
  const handleDownloadPDF = async () => {
    setIsExporting(true);
    try {
      const pdfWrapper = document.getElementById('temp-pdf-render');
      if (!pdfWrapper) {
        throw new Error("Render container not found");
      }

      // Synchronize the handwriting canvas to the PDF img element if drawn
      const pdfHandwritingSection = document.getElementById('pdf-handwriting-section');
      const pdfHandwritingImg = document.getElementById('pdf-handwriting-image') as HTMLImageElement;
      
      if (canvasRef.current && pdfHandwritingSection && pdfHandwritingImg) {
        pdfHandwritingImg.src = canvasRef.current.toDataURL('image/png');
        pdfHandwritingSection.classList.remove('hidden');
      } else if (pdfHandwritingSection) {
        pdfHandwritingSection.classList.add('hidden');
      }

      // Temporarily monkey-patch window.getComputedStyle to intercept OKLCH formats and convert them to standard RGBA.
      // This completely resolves html2canvas's "unsupported color function" crashes on Tailwind v4 elements.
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
        // 2. Capture high resolution image using html2canvas directly (no display-toggle flicker because of offscreen position)
        canvasCaptured = await html2canvas(pdfWrapper, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false
        });
      } finally {
        // Always restore the standard getComputedStyle immediately after the execution of html2canvas
        window.getComputedStyle = originalGetComputedStyle;
      }

      // 3. Mount in PDF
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
      
      // Save it
      pdf.save(`quaderno-cirillico-russo-propisi-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error(err);
      triggerToast("Si è verificato un errore durante la generazione del file PDF. Riprova.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcf8] text-[#3d3d3d] font-sans pb-16 relative">
      
      {/* Offscreen PDF Export Slate Container */}
      <div 
        id="temp-pdf-render" 
        className="fixed pointer-events-none w-[794px] min-h-[1123px] bg-white text-slate-900 p-12 flex flex-col justify-between border border-slate-200"
        style={{ left: '-10000px', top: '0', fontFamily: "'Montserrat', sans-serif", zIndex: -9999 }}
      >
        <div>
          {/* A4 Header Block */}
          <div className="border-b-2 border-slate-300 pb-4 mb-6 flex justify-between items-center text-[11px] font-mono tracking-wider uppercase text-slate-500">
            <div>
              <p className="font-bold text-slate-800 text-xs">ПРОПИСИ • КУРСИВНЫЙ ТЕТРАДЬ</p>
              <p className="mt-0.5">Esercizi di Calligrafia Cirillica Russa</p>
            </div>
            <div className="text-right">
              <p>DATA: {new Date().toLocaleDateString('it-IT')}</p>
              <p className="mt-0.5">Editor Scrittura & Disegno A Mano</p>
            </div>
          </div>

          {/* Render Styled Text Editor content */}
          <div className="mb-8">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">1. Testo Digitato (Stampatello o Corsivo)</h3>
            <div 
              lang="ru"
              className={`p-8 border border-slate-200 rounded-xl leading-relaxed whitespace-pre-wrap ${
                paperPattern === 'lined' ? 'paper-lined' : 
                paperPattern === 'grid' ? 'paper-grid' : 
                paperPattern === 'slanted' ? 'paper-slanted' : 'bg-slate-50'
              } ${activeFont !== 'sans' ? 'italic' : ''}`}
              style={{
                fontFamily: activeFont === 'sans' ? 'Montserrat' : 'Marck Script',
                fontSize: `${fontSize}px`,
                color: '#1e293b',
              }}
            >
              {text || "Nessun testo digitato."}
            </div>
          </div>

          {/* Render Hand-painted Canvas Drawing */}
          <div id="pdf-handwriting-section" className="hidden">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">2. Esercizio di Scrittura Libera a Mano</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white p-2">
              <img 
                id="pdf-handwriting-image"
                src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" 
                alt="Scrittura a mano" 
                className="w-full h-auto max-h-[420px] object-contain block mx-auto"
              />
            </div>
          </div>
        </div>

        {/* Export Footer */}
        <div className="border-t border-slate-200 pt-4 text-center text-[9px] font-mono text-slate-400">
          <p>© Generato tramite Russian Cyrillic Handwriting Editor - Esercizi di Calligrafia su Righe Diagonali 75°</p>
        </div>
      </div>

      {/* Top Stylish Application Navbar */}
      <header className="bg-[#f5f2ed] border-b border-[#e5e0d5] sticky top-0 z-30 shadow-xs text-[#3d3d3d]">
        <div className="max-w-7xl mx-auto px-4 py-3.5 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#5a5a40] rounded-xl flex items-center justify-center shadow-md shadow-[#5a5a40]/10 text-xl font-bold text-white border border-[#484833]">
              Ру
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-md sm:text-lg font-bold text-[#3d3d3d] tracking-tight font-sans">Родная Речь • Corsivo Cirillico</h1>
                <span className="hidden sm:inline bg-[#5a5a40]/10 text-[#5a5a40] border border-[#5a5a40]/30 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase">
                  Прописи
                </span>
              </div>
              <p className="text-xs text-[#6e685c] tracking-normal mt-0.5 select-none">
                Editor interattivo di scrittura russa a mano e con tastiera virtuale (Stampatello e Corsivo)
              </p>
            </div>
          </div>

          {/* Top Actions: Export File formats */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleDownloadText}
              disabled={!text}
              className="px-4 py-2 bg-white hover:bg-[#faf8f5] disabled:opacity-50 text-[#3d3d3d] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all border border-[#e5e0d5] shadow-xs"
              title="Esporta il testo digitato in formato TXT"
            >
              <FileText className="w-4 h-4 text-[#5a5a40]" />
              <span>Salva Testo (.txt)</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className={`px-4 py-2 bg-[#5a5a40] hover:bg-[#484833] disabled:bg-[#5a5a40]/70 text-white rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all border border-[#484833] shadow-md shadow-[#5a5a40]/10 ${
                isExporting ? 'animate-pulse' : ''
              }`}
              title="Salva un documento PDF stampabile con righe inclinate, testo ed esercizio manuale"
            >
              <Download className="w-4 h-4 text-emerald-100" />
              <span>{isExporting ? 'Generazione PDF...' : 'Esporta PDF (.pdf)'}</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Body Grid Container */}
      <main className="max-w-7xl mx-auto px-4 mt-6 sm:px-6 lg:px-8">
        
        {/* Workspace views and navigation sub-bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#ebdcc3] pb-4 mb-6 select-none">
          
          {/* Main workspace mode selectors */}
          <div className="flex bg-[#ebdcc3]/20 p-1 rounded-xl border border-[#ebdcc3] gap-1 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setActiveTab('split')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === 'split' 
                  ? 'bg-[#5a5a40] text-white shadow-sm font-bold' 
                  : 'text-[#6e685c] hover:text-[#3d3d3d] hover:bg-white/50'
              }`}
            >
              <Columns className="w-3.5 h-3.5 text-inherit" />
              <span>Doppio Esercitante</span>
            </button>

            <button
              onClick={() => setActiveTab('type-only')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === 'type-only'
                  ? 'bg-[#5a5a40] text-white shadow-sm font-bold' 
                  : 'text-[#6e685c] hover:text-[#3d3d3d] hover:bg-white/50'
              }`}
            >
              <Type className="w-3.5 h-3.5 text-inherit" />
              <span>Solo Tastiera ed Editor</span>
            </button>

            <button
              onClick={() => setActiveTab('write-only')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === 'write-only'
                  ? 'bg-[#5a5a40] text-white shadow-sm font-bold' 
                  : 'text-[#6e685c] hover:text-[#3d3d3d] hover:bg-white/50'
              }`}
            >
              <PenTool className="w-3.5 h-3.5 text-inherit" />
              <span>Solo Scrittura a Mano</span>
            </button>

            <button
              onClick={() => setActiveTab('reference')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === 'reference'
                  ? 'bg-[#5a5a40] text-white shadow-sm font-bold' 
                  : 'text-[#6e685c] hover:text-[#3d3d3d] hover:bg-white/50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-inherit" />
              <span>Studio Alfabeto Corsivo</span>
            </button>
          </div>

          {/* Quick learning assistance stats */}
          <div className="text-xs text-[#575742] flex items-center gap-2.5 bg-[#f5f2ed] p-2.5 px-4 rounded-xl border border-[#e5e0d5]">
            <span className="flex h-2 w-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>Pronto per l'esercitazione corsivo. Stile righe inclinate attivabili.</span>
          </div>

        </div>

        {/* Main interactive grid based on tab */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
          >
            {/* STUDY REFERENCE CHART PANEL */}
            {activeTab === 'reference' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Cyrillic Letters list */}
                <div className="lg:col-span-2 bg-[#f5f2ed] border border-[#ebdcc3] rounded-2xl p-5 shadow-sm text-[#3d3d3d]">
                  <div className="mb-4">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#3d3d3d] mb-1 flex items-center gap-1.5">
                      <BookMarked className="w-4 h-4 text-[#5a5a40]" />
                      Tavola di Riferimento: Stampatello vs Corsivo
                    </h2>
                    <p className="text-xs text-[#6e685c]">
                      I caratteri russi in corsivo differiscono notevolmente dallo stampatello. Fai clic su ciascuno dei 33 caratteri per esaminarne i dettagli e capire le differenze grafiche rispetto all'alfabeto latino!
                    </p>
                  </div>

                       <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                    {CursiveRussianReference.map((item, index) => {
                      const isSelected = selectedReferenceLetter.upper === item.upper;
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedReferenceLetter(item)}
                          className={`p-3.5 rounded-xl border flex flex-col items-center justify-between gap-2 transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-[#5a5a40]/15 border-[#5a5a40] text-[#3d3d3d] shadow-sm font-bold scale-[1.02]' 
                              : 'bg-white border-[#ebdcc3] hover:border-[#5a5a40]/60 text-[#3d3d3d]'
                          }`}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-0.5">({item.translit})</span>
                            <span className="text-lg font-bold font-sans text-slate-800">{item.upper} {item.lower}</span>
                          </div>
                          <span 
                            lang="ru" 
                            className={`text-2xl text-[#5a5a40] font-medium min-h-[32px] flex items-center justify-center ${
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
                 <div className="bg-[#f5f2ed] border border-[#ebdcc3] rounded-2xl p-5 shadow-sm flex flex-col justify-between text-[#3d3d3d]">
                   <div>
                     <div className="flex items-center justify-between text-xs text-[#5a5a40] uppercase tracking-widest font-mono mb-2">
                       <span className="flex items-center gap-1.5">
                         <Sparkles className="w-3.5 h-3.5" /> Dettaglio Lettera
                       </span>
                       <span className="bg-[#5a5a40]/10 text-[#5a5a40] text-[10px] px-2 py-0.5 rounded-md font-bold">
                         Trascrizione: {selectedReferenceLetter.translit}
                       </span>
                     </div>
 
                     <div className="bg-white rounded-xl p-6 border border-[#e5e0d5] text-center mb-6 relative overflow-hidden">
                       <div className="absolute top-2 left-2 text-[10px] text-slate-400 font-mono">
                         Anteprima
                       </div>
                       
                       {/* Big side-by-side comparison */}
                       <div className="flex items-center justify-around gap-4 mb-4 mt-2">
                         <div className="flex flex-col items-center">
                           <span className="text-3xl font-bold text-[#3d3d3d] font-sans">
                             {selectedReferenceLetter.upper} {selectedReferenceLetter.lower}
                           </span>
                           <span className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-wider">A Stampa</span>
                         </div>
                         
                         <div className="text-slate-400 text-xl font-mono">➔</div>
 
                         <div className="flex flex-col items-center">
                           <span 
                             lang="ru"
                             className={`text-5xl text-[#5a5a40] ${
                               activeFont === 'sans' ? 'font-sans font-bold' : 'font-cursive-scholastic italic'
                             }`}
                           >
                             {selectedReferenceLetter.upper} {selectedReferenceLetter.lower}
                           </span>
                           <span className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-wider">In Corsivo</span>
                         </div>
                       </div>
                     </div>
 
                     <div className="space-y-4">
                       <div>
                         <h4 className="text-xs font-bold text-[#3d3d3d] uppercase tracking-wider mb-1">Come si scrive:</h4>
                         <p className="text-xs text-[#6e685c] leading-relaxed font-sans">
                           {selectedReferenceLetter.desc}
                         </p>
                       </div>
 
                       <div className="bg-white p-3 rounded-xl border border-[#ebdcc3]">
                         <h4 className="text-xs font-bold text-[#3d3d3d] uppercase tracking-wider mb-1 flex items-center gap-1">
                           Consiglio per la Calligrafia:
                         </h4>
                         <p className="text-[11px] text-[#6e685c] leading-relaxed">
                           Seleziona la scheda <span className="font-semibold text-[#5a5a40]">Solo Scrittura a Mano</span>. Usa la penna per tracciare la lettera seguendo le righe inclinate standard a 75° (corsivo sovietico).
                         </p>
                       </div>
                     </div>
                   </div>
 
                   <div className="mt-8 space-y-2">
                     <div className="grid grid-cols-2 gap-2">
                       <button
                         onClick={() => handleKeyPress(selectedReferenceLetter.upper)}
                         className="py-2.5 bg-[#5a5a40] hover:bg-[#484833] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors border border-[#484833]"
                         title={`Inserisce "${selectedReferenceLetter.upper}"`}
                       >
                         <span>Inserisci "{selectedReferenceLetter.upper}"</span>
                       </button>
                       <button
                         onClick={() => handleKeyPress(selectedReferenceLetter.lower)}
                         className="py-2.5 bg-white hover:bg-[#faf8f5] text-[#5a5a40] rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors border border-[#e5e0d5]"
                         title={`Inserisce "${selectedReferenceLetter.lower}"`}
                       >
                         <span>Inserisci "{selectedReferenceLetter.lower}"</span>
                       </button>
                     </div>
                     <p className="text-[10px] text-center text-[#6e685c]">
                       Inserisci il carattere nel quaderno di digitazione
                     </p>
                   </div>
                 </div>

              </div>
            )}

            {/* SPLIT SCREEN PRESET WORKSPACE */}
            {activeTab === 'split' && (
              <div className="flex flex-col gap-6">
                
                {/* Visual learning exercises helper */}
                <div className="bg-[#f5f2ed] border border-[#ebdcc3] rounded-2xl p-4 flex flex-col md:flex-row items-start md:align-middle justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-[#5a5a40] uppercase tracking-wider mb-0.5">🚀 Esercizio Pratico Guidato</h3>
                    <p className="text-xs text-[#575742]">
                      Scegli un esercizio modello per caricarlo nell'editor. Ottimo per fare copia manuale e digitata:
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {RussianExercises.map((e, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleLoadExercise(e.phrase)}
                        className="px-3 py-1.5 bg-white border border-[#e5e0d5] hover:border-[#5a5a40] text-[#3d3d3d] hover:text-[#5a5a40] rounded-lg text-[10px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                        title={e.translation}
                      >
                        <ChevronRight className="w-3 h-3 text-[#5a5a40]" />
                        <span>{e.title}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  
                  {/* Left panel: Text Editor */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between px-1 select-none">
                      <span className="text-xs font-bold tracking-wider uppercase text-[#575742] flex items-center gap-1.55">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5a5a40]"></span>
                        Quaderno di Digitazione
                      </span>
                      <span className="text-[10px] text-[#8c867a]">
                        Visualizza in corsivo e digita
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
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between px-1 select-none">
                      <span className="text-xs font-bold tracking-wider uppercase text-[#575742] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5a5a40]"></span>
                        Lavagna di Scrittura a Mano (Propisi)
                      </span>
                      <span className="text-[10px] text-[#8c867a]">
                        Scrivi a mano libera con la penna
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
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-2 px-1 select-none">
                    <span className="text-xs font-bold tracking-wider uppercase text-[#575742] flex items-center gap-1">
                      Tastiera Virtuale Cirillica (ЙЦУКЕН)
                    </span>
                    <span className="text-[10px] text-[#8c867a]">
                      Ottima per input senza layout cirillico fisico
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
                
                <div className="max-w-4xl mx-auto w-full flex flex-col gap-4">
                  <div className="flex items-center justify-between px-1 select-none">
                    <span className="text-xs font-bold tracking-wider uppercase text-[#575742]">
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
                
                <div className="max-w-4xl mx-auto w-full flex flex-col gap-4">
                  <div className="flex items-center justify-between px-1 select-none">
                    <span className="text-xs font-bold tracking-wider uppercase text-[#575742]">
                      Esercitazione di Calligrafia e Tratti (Schermo Intero)
                    </span>
                  </div>

                  <HandwritingCanvas
                    paperPattern={paperPattern}
                    setPaperPattern={setPaperPattern}
                    canvasRef={canvasRef}
                  />

                  <div className="bg-[#f5f2ed] border border-[#ebdcc3] rounded-2xl p-4 text-xs leading-relaxed text-[#3d3d3d]">
                    <h4 className="font-bold text-[#2a2a2a] mb-1">💡 Istruzioni per la calligrafia in corsivo (Прописи):</h4>
                    <p>
                      Attiva il modello <strong>"Guide Corsivo"</strong> per mostrare sullo sfondo le linee diagonali inclinate a 75°. I caratteri cirillici in corsivo, come <code className="text-[#5a5a40] font-cursive-scholastic italic">ж</code>, <code className="text-[#5a5a40] font-cursive-scholastic italic">д</code> e <code className="text-[#5a5a40] font-cursive-scholastic italic">т</code>, devono essere paralleli alle linee guida. Ottimo per la coordinazione occhio-mano!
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#fafbf8] border border-[#ebdcc3] rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center animate-fade-in"
            >
              <div className="w-12 h-12 bg-[#ebdcc3]/40 rounded-full flex items-center justify-center mx-auto mb-3.5">
                <HelpCircle className="w-6 h-6 text-[#5a5a40]" />
              </div>
              <h3 className="text-xs font-bold text-[#5a5a40] uppercase tracking-wider mb-2">Richiesta di Conferma</h3>
              <p className="text-xs text-[#575742] mb-6 leading-relaxed">
                {confirmAction.message}
              </p>
              <div className="flex justify-center gap-2.5">
                <button
                  onClick={() => setConfirmAction(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#e9e4db]/80 text-[#575742] hover:bg-[#ebdcc3] cursor-pointer transition-colors border-0"
                >
                  Annulla
                </button>
                <button
                  onClick={() => {
                    confirmAction.onConfirm();
                    setConfirmAction(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a5a40] text-white hover:bg-[#484833] cursor-pointer transition-colors border-0"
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
              className="bg-[#5a5a40] text-white text-xs px-4 py-2.5 rounded-xl shadow-lg border border-[#ebdcc3]/10 font-medium tracking-wide flex items-center gap-2 shadow-black/10"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-pulse" />
              <span>{toastMessage}</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
