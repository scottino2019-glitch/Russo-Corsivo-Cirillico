import React, { useState } from 'react';
import { 
  CyrillicRow1, 
  CyrillicRow2, 
  CyrillicRow3, 
  CyrillicNumbers, 
  CyrillicSymbolsRow1 
} from '../data/keyboard';
import { KeyConfig } from '../types';
import { ArrowBigUp, Delete, CornerDownLeft, Space, Hash, Languages } from 'lucide-react';

interface VirtualKeyboardProps {
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
  onSpace: () => void;
  onClear: () => void;
  isCursiveMode: boolean;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  onKeyPress,
  onBackspace,
  onEnter,
  onSpace,
  onClear,
  isCursiveMode
}) => {
  const [isShiftActive, setIsShiftActive] = useState<boolean>(false);
  const [isCapsLock, setIsCapsLock] = useState<boolean>(false);
  const [currentLayout, setCurrentLayout] = useState<'letters' | 'symbols'>('letters');
  const [showCursivePreview, setShowCursivePreview] = useState<boolean>(true);

  const handleKeyClick = (key: KeyConfig) => {
    const isUpper = isShiftActive || isCapsLock;
    const value = isUpper ? key.upper : key.lower;
    onKeyPress(value);
    
    if (isShiftActive) {
      setIsShiftActive(false);
    }
  };

  const getLetterToDisplay = (key: KeyConfig) => {
    const isUpper = isShiftActive || isCapsLock;
    return isUpper ? key.upper : key.lower;
  };

  const renderKey = (key: KeyConfig, index: number) => {
    const letterToDisplay = getLetterToDisplay(key);
    const cursivePreview = getLetterToDisplay(key);

    return (
      <button
        key={index}
        onClick={() => handleKeyClick(key)}
        className={`flex-1 min-w-[30px] h-14 md:h-16 bg-[#faf8f5] hover:bg-[#fde68a] border border-[#1e293b] border-b-[3px] border-b-[#0f172a] hover:border-[#b45309] shadow-xs rounded-lg flex flex-col items-center justify-center gap-0.5 py-1 px-1 transition-colors text-[#111111] active:scale-95 duration-100 cursor-pointer ${
          isCursiveMode ? 'ring-0' : ''
        }`}
        id={`key-cyrillic-${key.lower}`}
      >
        <span className="text-base md:text-lg font-extrabold font-sans leading-none text-[#111111]">
          {letterToDisplay}
        </span>

        {showCursivePreview && (
          <span 
            lang="ru"
            className="text-sm md:text-base text-[#1d4ed8] font-bold italic leading-none font-cursive-scholastic"
          >
            {cursivePreview}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="w-full bg-[#475569] border-[3px] border-[#1e293b] rounded-xl p-3.5 md:p-4 select-none shadow-lg">
      {/* Keyboard Controls Panel */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCurrentLayout(currentLayout === 'letters' ? 'symbols' : 'letters')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 border border-[#0f172a] ${
              currentLayout === 'symbols' 
                ? 'bg-[#0f766e] text-[#f1f5f9] hover:bg-[#b45309]' 
                : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
          >
            <Hash className="w-4 h-4" />
            <span>{currentLayout === 'letters' ? 'Numeri e Simboli' : 'Lettere ABC'}</span>
          </button>

          <button
            onClick={() => setShowCursivePreview(!showCursivePreview)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 border border-[#0f172a] ${
              showCursivePreview 
                ? 'bg-[#1e3a8a] text-[#f1f5f9] hover:bg-[#0f766e]' 
                : 'bg-[#ebe8e1] text-[#111111] hover:bg-[#fde68a]'
            }`}
          >
            <Languages className="w-4 h-4" />
            <span>{showCursivePreview ? 'Nascondi Corsivo' : 'Mostra Corsivo'}</span>
          </button>
        </div>

        {/* Indicators */}
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#111111] font-mono bg-[#ebe8e1] px-3 py-1.5 rounded-lg border border-[#0f172a]">
          <span className={isCapsLock ? 'text-[#b45309] font-extrabold' : 'text-slate-600 font-semibold'}>CAPS</span>
          <span className="text-slate-400">|</span>
          <span className={isShiftActive ? 'text-[#1d4ed8] font-extrabold' : 'text-slate-600 font-semibold'}>SHIFT</span>
          <span className="text-slate-400">|</span>
          <span className="text-[#111111] font-extrabold">ЙЦУКЕН</span>
        </div>
      </div>

      {/* Keyboard Key Grid */}
      <div className="flex flex-col gap-2">
        {/* Row 0 */}
        <div className="flex w-full gap-1.5">
          {currentLayout === 'letters' ? (
            CyrillicNumbers.map((k, i) => renderKey(k, i))
          ) : (
            CyrillicSymbolsRow1.map((k, i) => renderKey(k, i))
          )}
        </div>

        {/* Row 1 */}
        <div className="flex w-full gap-1.5">
          {currentLayout === 'letters' ? (
            CyrillicRow1.map((k, i) => renderKey(k, i))
          ) : (
            <>
              {['@', '#', '$', '€', '£', '_', '&', '-', '+', '(', ')', '/'].map((sym, i) => (
                <button
                  key={i}
                  onClick={() => onKeyPress(sym)}
                  className="flex-1 h-14 md:h-16 bg-[#faf8f5] hover:bg-[#fde68a] border border-[#1e293b] border-b-[3px] border-b-[#0f172a] hover:border-[#b45309] shadow-xs rounded-lg flex items-center justify-center font-sans text-base md:text-lg font-extrabold text-[#111111] cursor-pointer active:scale-95 duration-100"
                >
                  {sym}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Row 2 */}
        <div className="flex w-full gap-1.5 pl-[2%]">
          {currentLayout === 'letters' ? (
            CyrillicRow2.map((k, i) => renderKey(k, i))
          ) : (
            <>
              {['*', '"', '\'', ':', ';', '!', '?', '\\', '|', '{', '}'].map((sym, i) => (
                <button
                  key={i}
                  onClick={() => onKeyPress(sym)}
                  className="flex-1 h-14 md:h-16 bg-[#faf8f5] hover:bg-[#fde68a] border border-[#1e293b] border-b-[3px] border-b-[#0f172a] hover:border-[#b45309] shadow-xs rounded-lg flex items-center justify-center font-sans text-base md:text-lg font-extrabold text-[#111111] cursor-pointer active:scale-95 duration-100"
                >
                  {sym}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Row 3 */}
        <div className="flex w-full gap-1.5">
          <button
            onClick={() => setIsShiftActive(!isShiftActive)}
            className={`flex-[1.5] h-14 md:h-16 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 duration-100 ${
              isShiftActive 
                ? 'bg-[#1d4ed8] hover:bg-[#0f766e] text-[#f1f5f9] border border-[#0f172a]' 
                : 'bg-[#cbd5e1] hover:bg-[#fde68a] text-[#111111] border border-[#1e293b] border-b-[3px] border-b-[#0f172a] shadow-xs'
            }`}
            title="Shift"
          >
            <ArrowBigUp className="w-5 h-5" />
            <span className="hidden md:inline text-sm font-bold font-sans">Shift</span>
          </button>

          {currentLayout === 'letters' ? (
            CyrillicRow3.map((k, i) => renderKey(k, i))
          ) : (
            <>
              {['~', '`', '<', '>', '=', '[', ']', '%', '^', '§'].map((sym, i) => (
                <button
                  key={i}
                  onClick={() => onKeyPress(sym)}
                  className="flex-1 h-14 md:h-16 bg-[#faf8f5] hover:bg-[#fde68a] border border-[#1e293b] border-b-[3px] border-b-[#0f172a] hover:border-[#b45309] shadow-xs rounded-lg flex items-center justify-center font-sans text-base md:text-lg font-extrabold text-[#111111] cursor-pointer active:scale-95 duration-100"
                >
                  {sym}
                </button>
              ))}
            </>
          )}

          <button
            onClick={onBackspace}
            className="flex-[1.5] h-14 md:h-16 bg-rose-200 hover:bg-rose-700 hover:text-[#f1f5f9] border border-rose-800 border-b-[3px] border-b-rose-950 text-rose-950 shadow-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 duration-100"
            title="Cancella"
          >
            <Delete className="w-5 h-5" />
            <span className="hidden md:inline text-sm font-bold font-sans">Canc</span>
          </button>
        </div>

        {/* Row 4 */}
        <div className="flex w-full gap-1.5 md:gap-2">
          <button
            onClick={() => setIsCapsLock(!isCapsLock)}
            className={`flex-[1.3] h-14 md:h-16 rounded-lg border flex flex-col items-center justify-center text-xs md:text-sm font-bold cursor-pointer transition-colors active:scale-95 duration-100 ${
              isCapsLock 
                ? 'bg-[#b45309] hover:bg-[#92400e] text-[#f1f5f9] border-[#0f172a]' 
                : 'bg-[#cbd5e1] hover:bg-[#fde68a] text-[#111111] border-[#1e293b] border-b-[3px] border-b-[#0f172a] shadow-xs'
            }`}
          >
            <span className="leading-tight font-sans">Bloc Maiusc</span>
          </button>

          <button
            onClick={onClear}
            className="flex-[1.1] h-14 md:h-16 bg-[#cbd5e1] hover:bg-rose-700 hover:text-[#f1f5f9] border border-[#1e293b] border-b-[3px] border-b-[#0f172a] text-[#111111] shadow-xs rounded-lg flex items-center justify-center transition-colors cursor-pointer active:scale-95 duration-100"
            title="Svuota tutto"
          >
            <span className="text-xs md:text-sm font-bold font-sans">Svuota</span>
          </button>

          <button
            onClick={onSpace}
            className="flex-[4] h-14 md:h-16 bg-[#faf8f5] hover:bg-[#fde68a] border border-[#1e293b] border-b-[3px] border-b-[#0f172a] hover:border-[#b45309] shadow-xs rounded-lg flex items-center justify-center text-[#111111] cursor-pointer active:scale-95 duration-100"
            title="Spazio"
          >
            <Space className="w-6 h-6" />
          </button>

          <button
            onClick={onEnter}
            className="flex-[1.5] h-14 md:h-16 bg-[#0f766e] hover:bg-[#b45309] text-[#f1f5f9] border border-[#0f172a] shadow-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 duration-100"
            title="Invio"
          >
            <CornerDownLeft className="w-4 h-4" />
            <span className="text-sm font-bold font-sans">Invio</span>
          </button>
        </div>
      </div>

      {/* Educational helper tip */}
      <div className="mt-3 text-xs sm:text-sm text-[#e2e8f0] font-medium text-center font-sans">
        Ogni tasto mostra sopra il carattere in <strong className="text-[#fde68a] font-extrabold">Stampatello</strong> e sotto in <strong className="text-sky-300 font-extrabold">Corsivo</strong>
      </div>
    </div>
  );
};
