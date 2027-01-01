// The frat's letters and name, in one place (Louis 2027-01-01: "sure we can rename it to KTK"). Draw FRAT / FRAT_LETTERS / FRAT_NAME, never type the letters into a file.
// Every new video is KTK. The six finished pledge videos keep KKM, so a late fix to one of them still matches what was posted.
// In every frame all three letters read or none do: a covered middle letter leaves "K K".
const EP = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('ep') || '' : '';
const OLD = /monkey-pledge|rush-week|elephant-walk|tiktok-pledge|bows-and-toes|goat-pledge/.test(EP);
export const FRAT = OLD ? 'KKM' : 'KTK';
export const FRAT_LETTERS = [...FRAT];
export const FRAT_NAME = OLD ? 'Kappa Kappa Mu' : 'Kappa Tau Kappa';
