export const ADMINS_MATRICULA = ["4144","70029","6266"];
export function money(n){ return (Number(n)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); }
export function formatBR(d){ return new Intl.DateTimeFormat('pt-BR').format(d||new Date()); }
export function todayKey(){ return new Date().toISOString().slice(0,10); }
export function emailFromMat(m){ return `${String(m).trim()}@movebuss.local`; }
