import React, { useRef, useImperativeHandle, forwardRef, useEffect, useState } from 'react';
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
  // Transliteration Toggle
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

// Phonetic transliteration table from Latin keyboard to Russian Cyrillic
const phoneticMap: { [key: string]: string } = {
  'a': 'а', 'b': 'б', 'v': 'в', 'g': 'г', 'd': 'д', 'e': 'е', 'z': 'з', 'i': 'и', 
  'j': 'й', 'k': 'к', 'l': 'л', 'm': 'м', 'n': 'н', 'o': 'о', 'p': 'п', 'r': 'р', 
  's': 'с', 't': 'т', 'u': 'у', 'f': 'ф', 'h': 'х', 'c': 'ц', 'y': 'ы', 'w': 'в',
  'A': 'А', 'B': 'Б', 'V': 'В', 'G': 'Г', 'D': 'Д', 'E': 'Е', 'Z': 'З', 'I': 'И', 
  'J': 'Й', 'K': 'К', 'L': 'Л', 'M': 'М', 'N': 'Н', 'O': 'О', 'P': 'П', 'R': 'Р', 
  'S': 'С', 'T': 'Т', 'U': 'У', 'F': 'Ф', 'H': 'Х', 'C': 'Ц', 'Y': 'Ы', 'W': 'В',
  'q': 'я', 'Q': 'Я', 'x': 'х', 'X': 'Х'
};

// Multigraph conversions (e.g. sh, ch, ya) processed dynamically on keystroke
const resolvePhoneticCombos = (inputText: string): string => {
  let result = inputText;
  
  // Define sequence replacements (supporting standard Latin typing AND partial Cyrillic sequences generated from key-by-key map fallback)
  const multigraphs: { pattern: string; replacement: string }[] = [
    // 1. Triple/Quadruple Merges (Cyrillic & Latin versions)
    { pattern: 'shch', replacement: 'щ' },
    { pattern: 'Shch', replacement: 'Щ' },
    { pattern: 'SHCH', replacement: 'Щ' },
    { pattern: 'sch', replacement: 'щ' },
    { pattern: 'Sch', replacement: 'Щ' },
    { pattern: 'SCH', replacement: 'Щ' },
    
    // Cyrillic sequential typing counterparts
    { pattern: 'схцх', replacement: 'щ' },
    { pattern: 'Схцх', replacement: 'Щ' },
    { pattern: 'СХЦХ', replacement: 'Щ' },
    { pattern: 'шцх', replacement: 'щ' },
    { pattern: 'Шцх', replacement: 'Щ' },
    { pattern: 'ШЦХ', replacement: 'Щ' },
    { pattern: 'сцх', replacement: 'щ' },
    { pattern: 'Сцх', replacement: 'Щ' },
    { pattern: 'СЦХ', replacement: 'Щ' },

    // 2. Double Merges
    { pattern: 'yo', replacement: 'ё' },
    { pattern: 'Yo', replacement: 'Ё' },
    { pattern: 'YO', replacement: 'Ё' },
    { pattern: 'jo', replacement: 'ё' },
    { pattern: 'Jo', replacement: 'Ё' },
    { pattern: 'JO', replacement: 'Ё' },
    
    // Cyrillic equivalents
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

    // Soft and Hard signs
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

  // Expose typing control mechanisms so virtual keyboard can manipulate textarea correctly
  useImperativeHandle(ref, () => ({
    insertChar(char: string) {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const originalText = textarea.value;

      // Insert character at caret
      const updatedText = originalText.substring(0, start) + char + originalText.substring(end);
      setText(updatedText);

      // Restore focus & cursor index (asynchronously so react update cycle resolves)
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
        // Delete selection
        updatedText = originalText.substring(0, start) + originalText.substring(end);
      } else if (start > 0) {
        // Delete backward character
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

  // Auto-copy text action
  const handleCopyClipboard = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  // Live translit on keyboard key events if Phonetic translation is enabled
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isPhonetic) return;

    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const character = e.key;

    // Direct transliteration of single characters (non-control keys)
    if (character.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      
      const mappedChar = phoneticMap[character] || character;
      const oldVal = textarea.value;
      
      // Calculate prefix before selection and append mappedChar
      const prefix = oldVal.substring(0, start) + mappedChar;
      const suffix = oldVal.substring(end);
      
      // Resolve combos on just the prefix, so the cursor correlates to the exact end of mapped prefix
      const resolvedPrefix = resolvePhoneticCombos(prefix);
      const combinedTranslit = resolvedPrefix + suffix;
      
      setText(combinedTranslit);

      // Store scroll positions to bypass layout flickering/jumping completely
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

  // Convert current font class to tailwind values
  const getFontFamilyClass = () => {
    switch (activeFont) {
      case 'cursive-scholastic':
        return 'font-cursive-scholastic italic tracking-[0.03em] leading-relaxed';
      case 'cursive-marck':
        return 'font-cursive-marck italic tracking-wide leading-relaxed';
      case 'cursive-bad':
        return 'font-cursive-bad italic tracking-normal leading-relaxed';
      case 'cursive-caveat':
        return 'font-cursive-caveat tracking-wide text-indigo-950 font-medium scale-102';
      case 'sans':
      default:
        return 'font-sans tracking-normal text-[#3d3d3d] leading-normal';
    }
  };

  // Resolve Paper Background utilities
  const getPaperClass = () => {
    switch (paperPattern) {
      case 'lined':
        return 'paper-lined shadow-inner';
      case 'grid':
        return 'paper-grid shadow-inner';
      case 'slanted':
        return 'paper-slanted shadow-inner';
      case 'blank':
      default:
        return 'bg-white shadow-inner';
    }
  };

  return (
    <div className="w-full flex flex-col bg-white border border-[#ebdcc3] rounded-2xl shadow-xs overflow-hidden h-[540px]">
      
      {/* Editor Controls Header */}
      <div className="bg-[#f5f2ed] border-b border-[#ebdcc3] p-3 flex flex-wrap items-center justify-between gap-3 select-none">
        
        {/* Style selection for Cyrillic letters: stampatello / corsivo */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#e9e4db]/80 p-1 rounded-xl">
          <button
            onClick={() => setActiveFont('sans')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              activeFont === 'sans' 
                ? 'bg-white text-[#3d3d3d] shadow-xs' 
                : 'text-[#6e685c] hover:text-[#3d3d3d]'
            }`}
            title="Caratteri Stampatello (Printed letters)"
          >
            <Type className="w-3.5 h-3.5" />
            <span>Stampatello</span>
          </button>
          
          <div className="h-4 w-[1px] bg-[#ebdcc3]"></div>

          <button
            onClick={() => setActiveFont('cursive-scholastic')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              activeFont === 'cursive-scholastic' 
                ? 'bg-[#5a5a40] text-white shadow-xs' 
                : 'text-[#6e685c] hover:text-[#3d3d3d]'
            }`}
            title="Classico Corsivo Russian Cursive (Vero Corsivo Cirillico)"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="font-bold">Corsivo Vero</span>
          </button>
        </div>

        {/* Paper Layout controls */}
        <div className="flex items-center gap-1.5 bg-[#e9e4db]/80 p-1 rounded-xl">
          <button
            onClick={() => setPaperPattern('slanted')}
            className={`p-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              paperPattern === 'slanted' ? 'bg-white text-[#5a5a40] shadow-xs border border-[#ebdcc3]/20' : 'text-[#6e685c]'
            }`}
            title="Esercizio Inclinato Propisi"
          >
            <Layers className="w-3.5 h-3.5 text-[#5a5a40]" />
          </button>
          <button
            onClick={() => setPaperPattern('lined')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              paperPattern === 'lined' ? 'bg-white text-[#5a5a40] shadow-xs border border-[#ebdcc3]/20' : 'text-[#6e685c]'
            }`}
            title="Righe Quaderno"
          >
            Righe
          </button>
          <button
            onClick={() => setPaperPattern('grid')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              paperPattern === 'grid' ? 'bg-white text-[#5a5a40] shadow-xs border border-[#ebdcc3]/20' : 'text-[#6e685c]'
            }`}
            title="Quadretti Quaderno"
          >
            Quadretti
          </button>
          <button
            onClick={() => setPaperPattern('blank')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              paperPattern === 'blank' ? 'bg-white text-[#5a5a40] shadow-xs border border-[#ebdcc3]/20' : 'text-[#6e685c]'
            }`}
            title="Foglio Pulito"
          >
            Puro
          </button>
        </div>

        {/* Text Actions */}
        <div className="flex items-center gap-1 select-none">
          {/* Zoom text sizing */}
          <button
            onClick={() => setFontSize(Math.max(12, fontSize - 2))}
            disabled={fontSize <= 12}
            className="p-1.5 hover:bg-white/60 rounded-lg text-[#6e685c] hover:text-[#3d3d3d] disabled:opacity-30 cursor-pointer"
            title="Riduci Carattere"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-mono text-[#3d3d3d] font-bold w-7 text-center">
            {fontSize}px
          </span>
          <button
            onClick={() => setFontSize(Math.min(48, fontSize + 2))}
            disabled={fontSize >= 48}
            className="p-1.5 hover:bg-white/60 rounded-lg text-[#6e685c] hover:text-[#3d3d3d] disabled:opacity-30 cursor-pointer"
            title="Ingrandisci Carattere"
          >
            <Plus className="w-4 h-4" />
          </button>

          <div className="h-4 w-[1px] bg-[#ebdcc3] mx-1"></div>

          {/* Copy & Clear */}
          <button
            onClick={handleCopyClipboard}
            disabled={!text}
            className="p-1.5 hover:bg-[#ebdcc3]/50 text-[#5a5a40] hover:text-[#484833] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            title="Copia negli Appunti"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={() => setText('')}
            disabled={!text}
            className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            title="Cancella testo"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Phonetic mode and feedback bar */}
      <div className="bg-[#fcfaf5] border-b border-[#ebdcc3] px-3.5 py-1.5 flex flex-wrap items-center justify-between text-xs text-[#575742] select-none">
        
        {/* Phonetic active converter */}
        <div className="flex items-center gap-2">
          <input
            id="phonetic-toggle"
            type="checkbox"
            checked={isPhonetic}
            onChange={(e) => setIsPhonetic(e.target.checked)}
            className="w-3.5 h-3.5 text-[#5a5a40] focus:ring-[#5a5a40] border-[#ebdcc3] rounded cursor-pointer"
          />
          <label htmlFor="phonetic-toggle" className="font-semibold text-[11px] md:text-xs text-[#484833] cursor-pointer select-none">
            Tastiera Fonetica Latina ➜ Cirillico attivo
          </label>
          <span className="text-[10px] text-[#6e685c] font-medium">
            (es. scrivi <code className="bg-[#e9e4db] text-[#3d3d3d] px-1 py-0.5 rounded font-mono font-bold">privet</code> per ottenere <code className="bg-[#e9e4db] text-[#3d3d3d] px-1 py-0.5 rounded font-bold font-sans">привет</code>)
          </span>
        </div>

        {/* Copy confirmation pop feedback */}
        {copiedNotification && (
          <span className="text-[10px] font-semibold text-[#5a5a40] bg-white border border-[#ebdcc3] px-2 py-0.5 rounded shadow-xs animate-fade-in">
            Testo Copiato!
          </span>
        )}
      </div>

      {/* Actual Text Workspace Area */}
      <div className="flex-1 w-full relative">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          lang="ru"
          className={`w-full h-full p-6 pb-20 focus:outline-hidden overflow-y-auto resize-none transition-all placeholder:text-[#c4bdb1] scroll-smooth leading-loose ${getFontFamilyClass()} ${getPaperClass()}`}
          style={{ fontSize: `${fontSize}px` }}
          placeholder="Digita qui con la tastiera virtuale cirillica sottostante, oppure usa la tastiera fisica..."
        />
        
        {/* Floating reference card with instructions if blank */}
        {!text && (
          <div className="absolute right-4 bottom-4 text-[#6e685c] pointer-events-none opacity-45 max-w-sm hidden sm:block bg-[#fbf9f5] border border-[#ebdcc3] p-2 rounded-lg text-[10px]">
            <p className="font-bold flex items-center gap-1 mb-0.5">
              <Info className="w-3 h-3 text-[#5a5a40]" /> Tastiera Fonetica Latina:
            </p>
            <p className="font-sans leading-relaxed text-[9px]">
              a=а, b=б, v=в, g=г, d=д, e=е, yo=ё, zh=ж, z=з, i=и, y=ы, k=к, l=л, m=м, n=н, o=о, p=п, r=р, s=с, t=т, u=у, f=ф, h=х, c=ц, ch=ч, sh=ш, shch=щ, ya=я, yu=ю, eh=э
            </p>
          </div>
        )}
      </div>

      {/* Footer statistics info */}
      <div className="bg-[#f5f2ed] px-3 py-1.5 text-[10px] text-[#8c867a] font-mono flex items-center justify-between border-t border-[#ebdcc3] select-none">
        <span>FONT ATTIVO: {activeFont.toUpperCase()}</span>
        <span>LUNGHEZZA: {text.length} caratteri</span>
      </div>
    </div>
  );
});

TextEditor.displayName = 'TextEditor';
