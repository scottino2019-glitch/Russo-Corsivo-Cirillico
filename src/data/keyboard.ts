import { KeyConfig } from '../types';

// Russian Cyrillic Standard Letters
export const CyrillicRow1: KeyConfig[] = [
  { lower: 'й', upper: 'Й', italicLower: 'й', italicUpper: 'Й' },
  { lower: 'ц', upper: 'Ц', italicLower: 'ц', italicUpper: 'Ц' },
  { lower: 'у', upper: 'У', italicLower: 'у', italicUpper: 'У' },
  { lower: 'к', upper: 'К', italicLower: 'к', italicUpper: 'К' },
  { lower: 'е', upper: 'Е', italicLower: 'е', italicUpper: 'Е' },
  { lower: 'н', upper: 'Н', italicLower: 'н', italicUpper: 'Н' },
  { lower: 'г', upper: 'Г', italicLower: 'г', italicUpper: 'Г' },
  { lower: 'ш', upper: 'Ш', italicLower: 'ш', italicUpper: 'Ш' },
  { lower: 'щ', upper: 'Щ', italicLower: 'щ', italicUpper: 'Щ' },
  { lower: 'з', upper: 'З', italicLower: 'з', italicUpper: 'З' },
  { lower: 'х', upper: 'Х', italicLower: 'х', italicUpper: 'Х' },
  { lower: 'ъ', upper: 'Ъ', italicLower: 'ъ', italicUpper: 'Ъ' },
];

export const CyrillicRow2: KeyConfig[] = [
  { lower: 'ф', upper: 'Ф', italicLower: 'ф', italicUpper: 'Ф' },
  { lower: 'ы', upper: 'Ы', italicLower: 'ы', italicUpper: 'Ы' },
  { lower: 'в', upper: 'В', italicLower: 'в', italicUpper: 'В' },
  { lower: 'а', upper: 'А', italicLower: 'а', italicUpper: 'А' },
  { lower: 'п', upper: 'П', italicLower: 'п', italicUpper: 'П' },
  { lower: 'р', upper: 'Р', italicLower: 'р', italicUpper: 'Р' },
  { lower: 'о', upper: 'О', italicLower: 'о', italicUpper: 'О' },
  { lower: 'л', upper: 'Л', italicLower: 'л', italicUpper: 'Л' },
  { lower: 'д', upper: 'Д', italicLower: 'д', italicUpper: 'Д' },
  { lower: 'ж', upper: 'Ж', italicLower: 'ж', italicUpper: 'Ж' },
  { lower: 'э', upper: 'Э', italicLower: 'э', italicUpper: 'Э' },
];

export const CyrillicRow3: KeyConfig[] = [
  { lower: 'я', upper: 'Я', italicLower: 'я', italicUpper: 'Я' },
  { lower: 'ч', upper: 'Ч', italicLower: 'ч', italicUpper: 'Ч' },
  { lower: 'с', upper: 'С', italicLower: 'с', italicUpper: 'С' },
  { lower: 'м', upper: 'М', italicLower: 'м', italicUpper: 'М' },
  { lower: 'и', upper: 'И', italicLower: 'и', italicUpper: 'И' },
  { lower: 'т', upper: 'Т', italicLower: 'т', italicUpper: 'Т' },
  { lower: 'ь', upper: 'Ь', italicLower: 'ь', italicUpper: 'Ь' },
  { lower: 'б', upper: 'Б', italicLower: 'б', italicUpper: 'Б' },
  { lower: 'ю', upper: 'Ю', italicLower: 'ю', italicUpper: 'Ю' },
  { lower: 'ё', upper: 'Ё', italicLower: 'ё', italicUpper: 'Ё' },
];

export const CyrillicNumbers: KeyConfig[] = [
  { lower: '1', upper: '!', italicLower: '1', italicUpper: '!' },
  { lower: '2', upper: '"', italicLower: '2', italicUpper: '"' },
  { lower: '3', upper: '№', italicLower: '3', italicUpper: '№' },
  { lower: '4', upper: ';', italicLower: '4', italicUpper: ';' },
  { lower: '5', upper: '%', italicLower: '5', italicUpper: '%' },
  { lower: '6', upper: ':', italicLower: '6', italicUpper: ':' },
  { lower: '7', upper: '?', italicLower: '7', italicUpper: '?' },
  { lower: '8', upper: '*', italicLower: '8', italicUpper: '*' },
  { lower: '9', upper: '(', italicLower: '9', italicUpper: '(' },
  { lower: '0', upper: ')', italicLower: '0', italicUpper: ')' },
  { lower: '-', upper: '_', italicLower: '-', italicUpper: '_' },
  { lower: '=', upper: '+', italicLower: '=', italicUpper: '+' },
];

export const CyrillicSymbolsRow1: KeyConfig[] = [
  { lower: '.', upper: ',', italicLower: '.', italicUpper: ',' },
  { lower: ',', upper: ';', italicLower: ',', italicUpper: ';' },
  { lower: ':', upper: '"', italicLower: ':', italicUpper: '"' },
  { lower: ';', upper: '\'', italicLower: ';', italicUpper: '\'' },
  { lower: '!', upper: '¡', italicLower: '!', italicUpper: '¡' },
  { lower: '?', upper: '¿', italicLower: '?', italicUpper: '¿' },
  { lower: '"', upper: '«', italicLower: '"', italicUpper: '«' },
  { lower: '\'', upper: '»', italicLower: '\'', italicUpper: '»' },
  { lower: '«', upper: '<', italicLower: '«', italicUpper: '<' },
  { lower: '»', upper: '>', italicLower: '»', italicUpper: '>' },
  { lower: '(', upper: '[', italicLower: '(', italicUpper: '[' },
  { lower: ')', upper: ']', italicLower: ')', italicUpper: ']' },
];

export interface AlphabetReferenceItem {
  upper: string;
  lower: string;
  translit: string;
  desc: string;
}

export const CursiveRussianReference: AlphabetReferenceItem[] = [
  { upper: 'А', lower: 'а', translit: 'A', desc: 'La maiuscola conserva una forma slanciata con ricciolo sinistro di preparazione; la minuscola è identica alla "a" del corsivo italiano.' },
  { upper: 'Б', lower: 'б', translit: 'B', desc: 'La maiuscola ha una barra ondulata protesa in alto; la minuscola corsiva è arrotondata in basso con una coda orizzontale in alto, simile ad un piccolo delta greco (б).' },
  { upper: 'В', lower: 'в', translit: 'V', desc: 'La maiuscola assomiglia alla "B" corsiva latina; la minuscola corsiva è identica alla "b" del corsivo italiano / latino (в -> b).' },
  { upper: 'Г', lower: 'г', translit: 'G (dura)', desc: 'La maiuscola ha un cappello ricurvo; la minuscola corsiva somiglia a un amo elastico o una s rovesciata allungata.' },
  { upper: 'Д', lower: 'д', translit: 'D', desc: 'La maiuscola corsiva si scrive come una specie di "D" decorata; la minuscola corsiva DIVENTA IDENTICA AD UNA "g" MINUSCOLA LATINA (д -> g). Questo è un dettaglio fondamentale da ricordare!' },
  { upper: 'Е', lower: 'е', translit: 'Ye / E', desc: 'La maiuscola e la minuscola corsive sono identiche rispettivamente alle lettere "E" e "e" del nostro corsivo latino.' },
  { upper: 'Ё', lower: 'ё', translit: 'Yo', desc: 'Si traccia esattamente come la "Е е", sormontata in alto da due puntini (dieresi) sia in stampatello che in corsivo.' },
  { upper: 'Ж', lower: 'ж', translit: 'Ž (J franc.)', desc: 'Fricativa sonora sibilante (pronunciata come la "j" francese). Si traccia legando con asole tre tratti verticali inclinati, assumendo la forma morbida di un ragnetto.' },
  { upper: 'З', lower: 'з', translit: 'Z (dolce)', desc: 'Assomiglia visivamente al numero "3", con la minuscola corsiva arricchita da un occhiello ricadente sotto il rigo di scrittura.' },
  { upper: 'И', lower: 'и', translit: 'I', desc: 'La maiuscola somiglia alla nostra "U"; la minuscola corsiva DIVENTA IDENTICA AD UNA "u" MINUSCOLA LATINA (и -> u).' },
  { upper: 'Й', lower: 'й', translit: 'I corta', desc: 'Si traccia come la "И и" (corsivo "u"), sormontata da una breve ondulata o piccolo amo ricurvo in alto.' },
  { upper: 'К', lower: 'к', translit: 'K', desc: 'Le gambe e i giunti assumono in corsivo un disegno morbido, curvilineo e raccordato a onda per le transizioni grafiche.' },
  { upper: 'Л', lower: 'л', translit: 'L', desc: 'Si traccia partendo con un piccolo e sinuoso tratto iniziale a terra a sinistra per poi risalire e discendere a destra.' },
  { upper: 'М', lower: 'м', translit: 'M', desc: 'Si traccia come una "m" corsiva latina a tre gambe ben distinte, iniziando a sinistra con un appoggio basso a terra.' },
  { upper: 'Н', lower: 'н', translit: 'N', desc: 'La maiuscola corsiva assomiglia alla "H" latina; la minuscola corsiva ha la barra di connessione orizzontale ondulata interna.' },
  { upper: 'О', lower: 'о', translit: 'O', desc: 'Identica alla nostra "O o". Presenta raccordi cursivi morbidi alti o bassi per legarsi fluido alle consonanti.' },
  { upper: 'П', lower: 'п', translit: 'P', desc: 'La maiuscola ha una barra orizzontale in alto; la minuscola corsiva DIVENTA IDENTICA AD UNA "n" MINUSCOLA LATINA (п -> n).' },
  { upper: 'Р', lower: 'р', translit: 'R', desc: 'La maiuscola corsiva somiglia alla "P" latina; la minuscola corsiva DIVENTA IDENTICA AD UNA "p" MINUSCOLA LATINA con asola di ritorno fluida (р -> p).' },
  { upper: 'С', lower: 'с', translit: 'S (sorda)', desc: 'Identica alla nostra "C c" latina sia in versione maiuscola che minuscola corsiva.' },
  { upper: 'Т', lower: 'т', translit: 'T', desc: 'La maiuscola corsiva si scrive con un cappello ad onda sorretto da tre gambe tese; la minuscola corsiva DIVENTA IDENTICA AD UNA "m" MINUSCOLA LATINA (т -> m).' },
  { upper: 'У', lower: 'у', translit: 'U', desc: 'La maiuscola corsiva somiglia alla "Y" latina; la minuscola corsiva DIVENTA IDENTICA AD UNA "y" MINUSCOLA LATINA (у -> y).' },
  { upper: 'Ф', lower: 'ф', translit: 'F', desc: 'Costituita graficamente da un tratto verticale dritto sormontato ai lati da due asole chiuse simmetriche specchiate.' },
  { upper: 'Х', lower: 'х', translit: 'Kh', desc: 'Suono aspirato (come la "h" in inglese o "ch" tedesco). Si traccia con due semilune contrapposte agganciate specularmente.' },
  { upper: 'Ц', lower: 'ц', translit: 'Ts (Z aspra)', desc: 'Pronuncia come la "z" di "mazzo". Si traccia come la "u" corsiva con l\'aggiunta di un piccolo occhiello sporgente sotto il rigo a destra.' },
  { upper: 'Ч', lower: 'ч', translit: 'Č (C dolce)', desc: 'Pronuncia come la "c" in "cena". Si scrive come un "4" in stampatello, e in corsivo ha un anello d\'innesco iniziale a forma di culla dolce.' },
  { upper: 'Ш', lower: 'ш', translit: 'Š (Sc)', desc: 'Pronuncia come "sci". Sia la maiuscola che la minuscola corsive DIVENTANO IDENTICHE AD UNA "w" LATINA (ш -> w).' },
  { upper: 'Щ', lower: 'щ', translit: 'Šč', desc: 'Pronuncia palatale sibilante intensa. Si traccia come la "ш" (corsivo "w") ma provvista di un piccolo occhiello ribassato sotto il rigo a destra.' },
  { upper: 'Ъ', lower: 'ъ', translit: 'Segno duro', desc: 'Privo di suono proprio, indica un intervallo di divisione fonetica. In corsivo ha uno stelo iniziale inclinato unito ad una piccola pancia bassa.' },
  { upper: 'Ы', lower: 'ы', translit: 'Y (I dura)', desc: 'Suono di "i" arretrata gutturale. Si compone disegnando in corsivo un occhiello basso unito via raccordo ad un pilastro dritto parallelo.' },
  { upper: 'Ь', lower: 'ь', translit: 'Segno molle', desc: 'Privo di suono proprio, palatalizza (addolcisce) la consonante antecedente. Si scrive come un cerchietto basso concluso (b.' },
  { upper: 'Э', lower: 'э', translit: 'E (aperta)', desc: 'Caratterizzata da una forma curvilinea aperta a sinistra (come una "C" al contrario) tagliata da una linea orizzontale interna a metà.' },
  { upper: 'Ю', lower: 'ю', translit: 'Yu', desc: 'Composta da una barra verticale sinistra allacciata dolcemente al centro ad un asola rotonda a forma di "o" a destra.' },
  { upper: 'Я', lower: 'я', translit: 'Ya', desc: 'Inizia con un morbido gancio d\'ingresso basso che sale a formare una goccia chiusa, per concludere con una corda inclinata a terra a destra.' }
];
