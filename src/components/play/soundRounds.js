import { wordOpt, wordQ } from '../../data/itemKit.js';
import { strip, W } from '../../data/vocab.js';

// The rounds of the practice boats. No other picture starts or ends with the sound that is asked for, by ear:
// alef and ayin count as the same sound, and so do vet and vav.
const round = (end) => ([target, answer, a, b]) => wordQ(`מִי ${end ? 'נִגְמָר' : 'מַתְחִיל'} כְּמוֹ ${W[target].n}?`, `מי ${end ? 'נגמר' : 'מתחיל'} כמו ${strip(W[target].n)}?`, W[answer], [W[a], W[b]], { target: wordOpt(W[target]) });
export const STARTS = [['bear', 'door', 'cat', 'sun'], ['carrot', 'rain', 'bear', 'tree'], ['watch', 'sun', 'rabbit', 'milk'], ['lion', 'rabbit', 'carrot', 'fish'], ['milk', 'cat', 'sea', 'watch']].map(round(false));
export const ENDS = [['dog', 'milk', 'carrot', 'sea'], ['rain', 'sea', 'watch', 'cat'], ['watch', 'balloon', 'lion', 'bear'], ['carrot', 'book', 'cat', 'sea'], ['bear', 'rabbit', 'apple', 'watch']].map(round(true));
