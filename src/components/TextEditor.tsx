import React, { useRef, useImperativeHandle, forwardRef, useState } from 'react';
import { FontType, PaperPattern } from '../types';
import { 
  Copy, 
  Trash2, 
  Plus, 
  Minus, 
  Type, 
  Layers, 
  Sparkles,
  Info
} from 'lucide-react';

interface TextEditorProps {
  text: string;
  setText: (value: string) => void;
  activeFont: FontType;
  setActiveFont: (font: FontType) => void;
  paperPattern: PaperPattern;
  setPaperPattern: (pattern: PaperPattern) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  isPhonetic: boolean;
  setIsPhonetic: (value: boolean) => void;
}

export interface TextEditorRef {
  insertChar: (char: string) => void;
  backspace: () => void;
  insertNewLine: () => void;
  insertSpace: () => void;
  clearAll: () => void;
  getTextAreaElement: () => HTMLTextAreaElement | null;
}

const phoneticMap: { [key: string]: string } = {
  'a': 'а', 'b': 'б', 'v': 'в', 'g': 'г', 'd': 'д', 'e': 'е', 'z': 'з', 'i': 'и', 
  'j': 'й', 'k': 'к', 'l': 'л', 'm': 'м', 'n': 'н', 'o': 'о', 'p': 'п', 'r': 'р', 
  's': 'с', 't': 'т', 'u': 'у', 'f': 'ф', 'h': 'х', 'c': 'ц', 'y': 'ы', 'w': 'в',
  'A': 'А', 'B': 'Б', 'V': 'В', 'G': 'Г', 'D': 'Д', 'E': 'Е', 'Z': 'З', 'I': 'И', 
  'J': 'Й', 'K': 'К', 'L': 'Л', 'M': 'М', 'N': 'Н', 'O': 'О', 'P': 'П', 'R': 'Р', 
  'S': 'С', 'T': 'Т', 'U': 'У', 'F': 'Ф', 'H': 'Х', 'C': 'Ц', 'Y': 'Ы', 'W': 'В',
  'q': 'я', 'Q': 'Я', 'x': 'х', 'X': 'Х'
};

const resolvePhoneticCombos = (inputText: string): string => {
  let result = inputText;
  
  const multigraphs: { pattern: string; replacement: string }[] = [
    { pattern: 'shch', replacement: 'щ' },
    { pattern: 'Shch', replacement: 'Щ' },
    { pattern: 'SHCH', replacement: 'Щ' },
    { pattern: 'sch', replacement: 'щ' },
    { pattern: 'Sch', replacement: 'Щ' },
    { pattern: 'SCH', replacement: 'Щ' },
    { pattern: 'схцх', replacement: 'щ' },
    { pattern: 'Схцх', replacement: 'Щ' },
    { pattern: 'СХЦХ', replacement: 'Щ' },
    { pattern: 'шцх', replacement: 'щ' },
    { pattern: 'Шцх', replacement: 'Щ' },
    { pattern: 'ШЦХ', replacement: 'Щ' },
    { pattern: 'сцх', replacement: 'щ' },
    { pattern: 'Сцх', replacement: 'Щ' },
    { pattern: 'СЦХ', replacement: 'Щ' },
    { pattern: 'yo', replacement: 'ё' },
    { pattern: 'Yo', replacement: 'Ё' },
    { pattern: 'YO', replacement: 'Ё' },
    { pattern: 'jo', replacement: 'ё' },
    { pattern: 'Jo', replacement: 'Ё' },
    { pattern: 'JO', replacement: 'Ё' },
    { pattern: 'ыо', replacement: 'ё' },
    { pattern: 'Ыо', replacement: 'Ё' },
    { pattern: 'ЫО', replacement: 'Ё' },
    { pattern: 'йо', replacement: 'ё' },
    { pattern: 'Йо', replacement: 'Ё' },
    { pattern: 'ЙО', replacement: 'Ё' },
    { pattern: 'zh', replacement: 'ж' },
    { pattern: 'Zh', replacement: 'Ж' },
    { pattern: 'ZH', replacement: 'Ж' },
    { pattern: 'зх', replacement: 'ж' },
    { pattern: 'Зх', replacement: 'Ж' },
    { pattern: 'ЗХ', replacement: 'Ж' },
    { pattern: 'sh', replacement: 'ш' },
    { pattern: 'Sh', replacement: 'Ш' },
    { pattern: 'SH', replacement: 'Ш' },
    { pattern: 'сх', replacement: 'ш' },
    { pattern: 'Сх', replacement: 'Ш' },
    { pattern: 'СХ', replacement: 'Ш' },
    { pattern: 'ch', replacement: 'ч' },
    { pattern: 'Ch', replacement: 'Ч' },
    { pattern: 'CH', replacement: 'Ч' },
    { pattern: 'цх', replacement: 'ч' },
    { pattern: 'Цх', replacement: 'Ч' },
    { pattern: 'ЦХ', replacement: 'Ч' },
    { pattern: 'ts', replacement: 'ц' },
    { pattern: 'Ts', replacement: 'Ц' },
    { pattern: 'TS', replacement: 'Ц' },
    { pattern: 'тс', replacement: 'ц' },
    { pattern: 'Тс', replacement: 'Ц' },
    { pattern: 'ТС', replacement: 'Ц' },
    { pattern: 'kh', replacement: 'х' },
    { pattern: 'Kh', replacement: 'Х' },
    { pattern: 'KH', replacement: 'Х' },
    { pattern: 'кх', replacement: 'х' },
    { pattern: 'Кх', replacement: 'Х' },
    { pattern: 'КХ', replacement: 'Х' },
    { pattern: 'ya', replacement: 'я' },
    { pattern: 'Ya', replacement: 'Я' },
    { pattern: 'YA', replacement: 'Я' },
    { pattern: 'ыа', replacement: 'я' },
    { pattern: 'Ыа', replacement: 'Я' },
    { pattern: 'ЫА', replacement: 'Я' },
    { pattern: 'йа', replacement: 'я' },
    { pattern: 'Йа', replacement: 'Я' },
    { pattern: 'ЙА', replacement: 'Я' },
    { pattern: 'yu', replacement: 'ю' },
    { pattern: 'Yu', replacement: 'Ю' },
    { pattern: 'YU', replacement: 'Ю' },
    { pattern: 'ju', replacement: 'ю' },
    { pattern: 'Ju', replacement: 'Ю' },
    { pattern: 'JU', replacement: 'Ю' },
    { pattern: 'ыу', replacement: 'ю' },
    { pattern: 'Ыу', replacement: 'Ю' },
    { pattern: 'ЫУ', replacement: 'Ю' },
    { pattern: 'йу', replacement: 'ю' },
    { pattern: 'Йу', replacement: 'Ю' },
    { pattern: 'ЙУ', replacement: 'Ю' },
    { pattern: 'eh', replacement: 'э' },
    { pattern: 'Eh', replacement: 'Э' },
    { pattern: 'EH', replacement: 'Э' },
    { pattern: 'je', replacement: 'э' },
    { pattern: 'Je', replacement: 'Э' },
    { pattern: 'JE', replacement: 'Э' },
    { pattern: 'ех', replacement: 'э' },
    { pattern: 'Ех', replacement: 'Э' },
    { pattern: 'ЕХ', replacement: 'Э' },
    { pattern: '\'\'', replacement: 'ъ' },
    { pattern: '`', replacement: 'ъ' },
    { pattern: '\'', replacement: 'ь' },
  ];

  for (const item of multigraphs) {
    const regex = new RegExp(item.pattern, 'g');
    result = result.replace(regex, item.replacement);
  }

  return result;
};

export const TextEditor = forwardRef<TextEditorRef, TextEditorProps>(({
  text,
  setText,
  activeFont,
  setActiveFont,
  paperPattern,
  setPaperPattern,
  fontSize,
  setFontSize,
  isPhonetic,
  setIsPhonetic
}, ref) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);

  useImperativeHandle(ref, () => ({
    insertChar(char: string) {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const originalText = textarea.value;

      const updatedText = originalText.substring(0, start) + char + originalText.substring(end);
      setText(updatedText);

      setTimeout(() => {
        textarea.focus();
        const nextCursor = start + char.length;
        textarea.setSelectionRange(nextCursor, nextCursor);
      }, 0);
    },

    backspace() {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const originalText = textarea.value;

      let updatedText = originalText;
      let nextCursor = start;

      if (start !== end) {
        updatedText = originalText.substring(0, start) + originalText.substring(end);
      } else if (start > 0) {
        updatedText = originalText.substring(0, start - 1) + originalText.substring(start);
        nextCursor = start - 1;
      }

      setText(updatedText);

      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(nextCursor, nextCursor);
      }, 0);
    },

    insertSpace() {
      this.insertChar(' ');
    },

    insertNewLine() {
      this.insertChar('\n');
    },

    clearAll() {
      setText('');
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    },

    getTextAreaElement() {
      return textareaRef.current;
    }
  }));

  const handleCopyClipboard = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isPhonetic) return;

    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const character = e.key;

    if (character.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      
      const mappedChar = phoneticMap[character] || character;
      const oldVal = textarea.value;
      
      const prefix = oldVal.substring(0, start) + mappedChar;
      const suffix = oldVal.substring(end);
      
      const resolvedPrefix = resolvePhoneticCombos(prefix);
      const combinedTranslit = resolvedPrefix + suffix;
      
      setText(combinedTranslit);

      const scrollTop = textarea.scrollTop;
      const scrollLeft = textarea.scrollLeft;
      const newCursorPos = resolvedPrefix.length;
      
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
          textareaRef.current.scrollTop = scrollTop;
          textareaRef.current.scrollLeft = scrollLeft;
        }
      }, 0);
    }
  };

  const getFontFamilyClass = () => {
    switch (activeFont) {
      case 'cursive-scholastic':
        return 'font-cursive-scholastic italic tracking-[0.03em] text-[#111111]';
      case 'sans':
      default:
        return 'font-sans tracking-normal text-[#111111]';
    }
  };

  // Synchronize lineHeight, top padding, and paper guide lines dynamically to fontSize
  // so every line's baseline sits cleanly on the ruling lines and inside grid rows.
  const gridCell = Math.max(15, Math.round((fontSize * 1.85) / 2));
  const rowHeight = gridCell * 2;
  const padTop = Math.max(8, Math.round(0.5 * rowHeight - 0.24 * fontSize));

  const getPaperStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      fontSize: `${fontSize}px`,
      lineHeight: `${rowHeight}px`,
      paddingTop: `${padTop}px`,
      backgroundColor: '#faf8f5',
      backgroundAttachment: 'local',
      backgroundPosition: '0 0',
    };

    if (paperPattern === 'lined') {
      return {
        ...base,
        backgroundSize: `100% ${rowHeight}px`,
        backgroundImage: `linear-gradient(to bottom, transparent ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight}px)`,
      };
    }

    if (paperPattern === 'grid') {
      return {
        ...base,
        backgroundSize: `${gridCell}px ${gridCell}px`,
        backgroundImage: `
          linear-gradient(to right, rgba(100, 116, 139, 0.20) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(100, 116, 139, 0.24) 1px, transparent 1px)
        `,
        backgroundPosition: `24px -1px`,
      };
    }

    if (paperPattern === 'slanted') {
      return {
        ...base,
        backgroundSize: `100% ${rowHeight}px, 100% 100%`,
        backgroundImage: `
          linear-gradient(to bottom, transparent ${gridCell - 1}px, rgba(100, 116, 139, 0.14) ${gridCell - 1}px, rgba(100, 116, 139, 0.14) ${gridCell}px, transparent ${gridCell}px, transparent ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight - 1}px, rgba(100, 116, 139, 0.34) ${rowHeight}px),
          repeating-linear-gradient(105deg, transparent 0px, transparent 43px, rgba(29, 78, 216, 0.14) 43px, rgba(29, 78, 216, 0.14) 44px)
        `,
      };
    }

    return base;
  };

  return (
    <div className="w-full flex flex-col bg-[#334155] border-[3px] border-[#1e293b] rounded-xl shadow-lg overflow-hidden h-[560px]">
      
      {/* Dark Charcoal Editor Controls Header */}
      <div className="bg-[#334155] border-b-2 border-[#1e293b] p-3 flex flex-wrap items-center justify-between gap-2.5 select-none">
        
        {/* Font Mode */}
        <div className="flex items-center gap-1 bg-[#1e293b] p-1 rounded-lg border border-[#0f172a]">
          <button
            onClick={() => setActiveFont('sans')}
            className={`px-3.5 py-2 rounded-md text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              activeFont === 'sans' 
                ? 'bg-[#0f766e] text-[#f1f5f9] shadow-xs' 
                : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Caratteri Stampatello"
          >
            <Type className="w-4 h-4" />
            <span>Stampatello</span>
          </button>

          <button
            onClick={() => setActiveFont('cursive-scholastic')}
            className={`px-3.5 py-2 rounded-md text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              activeFont === 'cursive-scholastic' 
                ? 'bg-[#0f766e] text-[#f1f5f9] shadow-xs' 
                : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Classico Corsivo Cirillico"
          >
            <Sparkles className={`w-4 h-4 ${activeFont === 'cursive-scholastic' ? 'text-amber-300 fill-amber-300' : 'text-[#0f766e]'}`} />
            <span>Corsivo Vero</span>
          </button>
        </div>

        {/* Paper Layout controls */}
        <div className="flex items-center gap-1 bg-[#1e293b] p-1 rounded-lg border border-[#0f172a]">
          <button
            onClick={() => setPaperPattern('slanted')}
            className={`px-2.5 py-2 rounded-md text-sm font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
              paperPattern === 'slanted' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Esercizio Inclinato Propisi"
          >
            <Layers className="w-4 h-4" />
            <span className="hidden xl:inline">Propisi</span>
          </button>
          <button
            onClick={() => setPaperPattern('lined')}
            className={`px-3 py-2 rounded-md text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              paperPattern === 'lined' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Righe Quaderno"
          >
            Righe
          </button>
          <button
            onClick={() => setPaperPattern('grid')}
            className={`px-3 py-2 rounded-md text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              paperPattern === 'grid' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Quadretti Quaderno"
          >
            Quadretti
          </button>
          <button
            onClick={() => setPaperPattern('blank')}
            className={`px-3 py-2 rounded-md text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              paperPattern === 'blank' ? 'bg-[#1d4ed8] text-[#f1f5f9]' : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
            title="Foglio Pulito"
          >
            Bianco
          </button>
        </div>

        {/* Text Actions */}
        <div className="flex items-center gap-1.5 select-none">
          <button
            onClick={() => setFontSize(Math.max(16, fontSize - 2))}
            disabled={fontSize <= 16}
            className="p-2 bg-[#ebe8e1] hover:bg-[#fde68a] border border-[#0f172a] rounded-lg text-[#111111] disabled:opacity-40 cursor-pointer transition-colors"
            title="Riduci Carattere"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-sm font-mono text-[#e2e8f0] font-bold w-12 text-center tabular-nums">
            {fontSize}px
          </span>
          <button
            onClick={() => setFontSize(Math.min(56, fontSize + 2))}
            disabled={fontSize >= 56}
            className="p-2 bg-[#ebe8e1] hover:bg-[#fde68a] border border-[#0f172a] rounded-lg text-[#111111] disabled:opacity-40 cursor-pointer transition-colors"
            title="Ingrandisci Carattere"
          >
            <Plus className="w-4 h-4" />
          </button>

          <div className="h-5 w-[1px] bg-slate-500 mx-1"></div>

          <button
            onClick={handleCopyClipboard}
            disabled={!text}
            className="p-2 bg-[#ebe8e1] hover:bg-[#0f766e] hover:text-[#f1f5f9] border border-[#0f172a] text-[#1d4ed8] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            title="Copia negli Appunti"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={() => setText('')}
            disabled={!text}
            className="p-2 bg-[#ebe8e1] hover:bg-rose-700 hover:text-[#f1f5f9] border border-[#0f172a] text-rose-700 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            title="Cancella testo"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Distinct Slate Sub-bar for Phonetic mode */}
      <div className="bg-[#475569] border-b-2 border-[#1e293b] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#e2e8f0] select-none">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            id="phonetic-toggle"
            type="checkbox"
            checked={isPhonetic}
            onChange={(e) => setIsPhonetic(e.target.checked)}
            className="w-4 h-4 accent-[#f59e0b] border-slate-300 rounded cursor-pointer"
          />
          <label htmlFor="phonetic-toggle" className="font-bold text-sm text-[#f1f5f9] cursor-pointer select-none">
            Tastiera Fonetica Latina ➜ Cirillico
          </label>
          <span className="text-sm text-[#e2e8f0]">
            (es. <code className="bg-[#1e293b] border border-[#0f172a] text-[#fde68a] px-1.5 py-0.5 rounded font-mono font-bold">privet</code> → <code className="bg-[#faf8f5] border border-[#0f172a] text-[#111111] px-1.5 py-0.5 rounded font-bold font-sans">привет</code>)
          </span>
        </div>

        {copiedNotification && (
          <span className="text-xs font-bold text-[#111111] bg-[#fde68a] border border-[#b45309] px-2.5 py-1 rounded-md shadow-xs">
            Testo Copiato!
          </span>
        )}
      </div>

      {/* Natural White Paper Sheet with Black Ink & Synchronized Ruling */}
      <div className="flex-1 w-full relative bg-[#faf8f5]">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          lang="ru"
          className={`w-full h-full px-6 pb-16 focus:outline-hidden overflow-y-auto resize-none transition-colors placeholder:text-slate-500 scroll-smooth ${getFontFamilyClass()}`}
          style={getPaperStyle()}
          placeholder="Digita qui con la tastiera virtuale cirillica sottostante, oppure usa la tastiera fisica..."
        />
        
        {!text && (
          <div className="absolute right-4 bottom-4 text-[#111111] pointer-events-none max-w-md hidden sm:block bg-[#e2e8f0] border-2 border-[#334155] p-3.5 rounded-lg shadow-sm">
            <p className="font-bold text-xs flex items-center gap-1.5 mb-1 text-[#0f766e]">
              <Info className="w-4 h-4" /> Guida Tastiera Fonetica Latina:
            </p>
            <p className="font-mono leading-relaxed text-xs text-[#111111] font-medium">
              a=а, b=б, v=в, g=г, d=д, e=е, yo=ё, zh=ж, z=з, i=и, y=ы, k=к, l=л, m=м, n=н, o=о, p=п, r=р, s=с, t=т, u=у, f=ф, h=х, c=ц, ch=ч, sh=ш, shch=щ, ya=я, yu=ю, eh=э
            </p>
          </div>
        )}
      </div>

      {/* Dark Charcoal Footer */}
      <div className="bg-[#334155] px-4 py-2 text-xs sm:text-sm text-[#e2e8f0] font-mono font-bold flex items-center justify-between border-t-2 border-[#1e293b] select-none tabular-nums">
        <span>FONT: {activeFont === 'sans' ? 'STAMPATELLO' : 'CORSIVO VERO'}</span>
        <span>CARATTERI: {text.length}</span>
      </div>
    </div>
  );
});

TextEditor.displayName = 'TextEditor';
