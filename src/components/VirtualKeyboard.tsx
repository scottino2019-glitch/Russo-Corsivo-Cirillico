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
  isCursiveMode: boolean; // Tells us whether the main editor is in cursive mode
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
    
    // Automatically turn off temporary Shift key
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
        className="flex-1 min-w-[28px] h-11 md:h-14 bg-white hover:bg-[#faf8f5] border border-[#e5e0d5] shadow-xs rounded-lg flex flex-col items-center justify-between py-1 px-0.5 transition-all text-[#3d3d3d] active:scale-95 duration-100 relative group cursor-pointer"
        id={`key-cyrillic-${key.lower}`}
      >
        {/* Main printed display */}
        <span className="text-sm md:text-md font-semibold font-sans">
          {letterToDisplay}
        </span>

        {/* Cursive italic reference preview */}
        {showCursivePreview && (
          <span 
            lang="ru"
            className="text-[10px] md:text-xs text-[#5a5a40] font-semibold italic opacity-95 font-cursive-scholastic"
          >
            {cursivePreview}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="w-full bg-[#f5f2ed] border border-[#ebdcc3] rounded-2xl p-3 md:p-4 select-none shadow-xs">
      {/* Keyboard Controls Panel */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          {/* Layout Quick Selector */}
          <button
            onClick={() => setCurrentLayout(currentLayout === 'letters' ? 'symbols' : 'letters')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              currentLayout === 'symbols' ? 'bg-[#5a5a40] text-white border border-[#484833]' : 'bg-white hover:bg-[#faf8f5] text-[#3d3d3d] border border-[#e5e0d5]'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            <span>{currentLayout === 'letters' ? 'Numeri e Simboli' : 'Lettere ABC'}</span>
          </button>

          {/* Cursive Sub-labels Toggle */}
          <button
            onClick={() => setShowCursivePreview(!showCursivePreview)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              showCursivePreview ? 'bg-[#5a5a40]/10 text-[#5a5a40] border border-[#5a5a40]/30' : 'bg-white hover:bg-[#faf8f5] text-[#3d3d3d] border border-[#e5e0d5]'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{showCursivePreview ? 'Nascondi Corsivo' : 'Mostra Corsivo'}</span>
          </button>
        </div>

        {/* Indicators */}
        <div className="flex items-center gap-2 text-xs text-[#6e685c] font-mono bg-white px-2.5 py-1 rounded-md border border-[#e5e0d5]">
          <span className={`${isCapsLock ? 'text-[#b45309] font-bold' : 'opacity-40'}`}>CAPS</span>
          <span className="opacity-25">|</span>
          <span className={`${isShiftActive ? 'text-[#2d5a84] font-bold' : 'opacity-40'}`}>SHIFT</span>
          <span className="opacity-25">|</span>
          <span className="text-[#5a5a40] font-medium">ЙЦУКЕН</span>
        </div>
      </div>

      {/* Keyboard Key Grid */}
      <div className="flex flex-col gap-1.5 md:gap-2">
        {/* Row 0: Numbers or Alternate Symbols */}
        <div className="flex w-full gap-1 md:gap-1.5">
          {currentLayout === 'letters' ? (
            CyrillicNumbers.map((k, i) => renderKey(k, i))
          ) : (
            CyrillicSymbolsRow1.map((k, i) => renderKey(k, i))
          )}
        </div>

        {/* Row 1: QWERTY level (ЙЦУКЕН) */}
        <div className="flex w-full gap-1 md:gap-1.5">
          {currentLayout === 'letters' ? (
            CyrillicRow1.map((k, i) => renderKey(k, i))
          ) : (
            <>
              {['@', '#', '$', '€', '£', '_', '&', '-', '+', '(', ')', '/'].map((sym, i) => (
                <button
                  key={i}
                  onClick={() => onKeyPress(sym)}
                  className="flex-1 h-11 md:h-14 bg-white hover:bg-[#faf8f5] border border-[#e5e0d5] shadow-xs rounded-lg flex items-center justify-center font-sans text-sm md:text-md font-semibold text-[#3d3d3d] cursor-pointer active:scale-95 duration-100"
                >
                  {sym}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Row 2: ASDFGH level (ФЫВАПР) */}
        <div className="flex w-full gap-1 md:gap-1.5 pl-[2%]">
          {currentLayout === 'letters' ? (
            CyrillicRow2.map((k, i) => renderKey(k, i))
          ) : (
            <>
              {['*', '"', '\'', ':', ';', '!', '?', '\\', '|', '{', '}'].map((sym, i) => (
                <button
                  key={i}
                  onClick={() => onKeyPress(sym)}
                  className="flex-1 h-11 md:h-14 bg-white hover:bg-[#faf8f5] border border-[#e5e0d5] shadow-xs rounded-lg flex items-center justify-center font-sans text-sm md:text-md font-semibold text-[#3d3d3d] cursor-pointer active:scale-95 duration-100"
                >
                  {sym}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Row 3: ZXCVBN level (ЯЧСМИТ) with Shift / Backspace integrated */}
        <div className="flex w-full gap-1 md:gap-1.5">
          {/* Shift Key left */}
          <button
            onClick={() => setIsShiftActive(!isShiftActive)}
            className={`flex-[1.5] h-11 md:h-14 rounded-lg flex items-center justify-center gap-1 transition-colors relative cursor-pointer active:scale-95 duration-100 ${
              isShiftActive 
                ? 'bg-[#2d5a84] hover:bg-[#1e4366] text-white border border-[#1e4366]' 
                : 'bg-[#e9e4db] hover:bg-[#ded7ca] text-[#3d3d3d] border border-[#ebdcc3] shadow-xs'
            }`}
            title="Shift"
          >
            <ArrowBigUp className="w-5 h-5" />
            <span className="hidden md:inline text-xs font-bold font-sans">Shift</span>
          </button>

          {currentLayout === 'letters' ? (
            CyrillicRow3.map((k, i) => renderKey(k, i))
          ) : (
            <>
              {['~', '`', '<', '>', '=', '[', ']', '%', '^', '§'].map((sym, i) => (
                <button
                  key={i}
                  onClick={() => onKeyPress(sym)}
                  className="flex-1 h-11 md:h-14 bg-white hover:bg-[#faf8f5] border border-[#e5e0d5] shadow-xs rounded-lg flex items-center justify-center font-sans text-sm md:text-md font-semibold text-[#3d3d3d] cursor-pointer active:scale-95 duration-100"
                >
                  {sym}
                </button>
              ))}
            </>
          )}

          {/* Backspace Key right */}
          <button
            onClick={onBackspace}
            className="flex-[1.5] h-11 md:h-14 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 hover:text-rose-800 shadow-xs rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer active:scale-95 duration-100"
            title="Cancella"
          >
            <Delete className="w-5 h-5" />
            <span className="hidden md:inline text-xs font-bold font-sans">Canc</span>
          </button>
        </div>

        {/* Row 4: Space, Enter, Caps Lock, Clear */}
        <div className="flex w-full gap-1.5 md:gap-2">
          {/* Caps Lock */}
          <button
            onClick={() => setIsCapsLock(!isCapsLock)}
            className={`flex-[1.2] h-11 md:h-14 rounded-lg border flex flex-col items-center justify-center text-xs font-bold cursor-pointer transition-colors active:scale-95 duration-100 ${
              isCapsLock 
                ? 'bg-[#b45309] hover:bg-[#9a4004] text-white border border-[#9a4004]' 
                : 'bg-[#e9e4db] hover:bg-[#ded7ca] text-[#3d3d3d] border border-[#ebdcc3] shadow-xs'
            }`}
          >
            <span className="leading-none text-[10px] md:text-xs font-sans">Bloc</span>
            <span className="leading-none text-[10px] md:text-xs font-sans">Maiusc</span>
          </button>

          {/* Quick Clear */}
          <button
            onClick={onClear}
            className="flex-[1] h-11 md:h-14 bg-[#e9e4db] hover:bg-[#ded7ca] border border-[#ebdcc3] text-[#3d3d3d] shadow-xs rounded-lg flex flex-col items-center justify-center transition-colors cursor-pointer active:scale-95 duration-100"
            title="Svuota tutto"
          >
            <span className="text-[10px] md:text-xs font-bold font-sans">Svuota</span>
            <span className="text-[9px] md:text-[10px] opacity-75 font-sans">Tutto</span>
          </button>

          {/* Space bar */}
          <button
            onClick={onSpace}
            className="flex-[4] h-11 md:h-14 bg-white hover:bg-[#faf8f5] border border-[#e5e0d5] shadow-xs rounded-lg flex items-center justify-center text-[#6e685c] cursor-pointer active:scale-95 duration-100"
            title="Spazio"
          >
            <Space className="w-5 h-5" />
          </button>

          {/* Enter key */}
          <button
            onClick={onEnter}
            className="flex-[1.5] h-11 md:h-14 bg-[#5a5a40] hover:bg-[#484833] text-white border border-[#484833] shadow-xs rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer active:scale-95 duration-100"
            title="Invio"
          >
            <CornerDownLeft className="w-4 h-4" />
            <span className="text-xs font-bold font-sans">Invio</span>
          </button>
        </div>
      </div>

      {/* Educational helper tip */}
      <div className="mt-3 text-[10px] text-[#6e685c] text-center flex items-center justify-center gap-1">
        <span className="inline-block w-2 h-2 rounded-full bg-[#5a5a40]"></span>
        <span className="font-sans">Ogni tasto mostra sopra il carattere in <strong>Stampatello</strong> e sotto in <strong>Corsivo</strong></span>
      </div>
    </div>
  );
};
