import { useCallback, useEffect, useState } from 'react';

// «جودة بصرية عالية» تفعّل مؤثرات ما بعد التصيير والسماء المسقطة؛
// «وضع توفير الأداء» يعطّلها. يُحفظ الاختيار على هذا الجهاز فقط (تفضيل عرض،
// لا يتضمن أي بيانات عن الطلاب ولا يُرسل إلى أي خادم).
const KEY = 'sciencelab:visual-quality';
const EVENT = 'sciencelab:visual-quality-change';

/** Rough low-end heuristic: few cores or little memory, or the user asked for less motion. */
export function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return true;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return cores <= 4 || memory <= 4 || reducedMotion;
}

function read(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'high') return true;
    if (saved === 'performance') return false;
  } catch { /* storage may be blocked */ }
  return !isLowEndDevice();
}

export function useVisualQuality() {
  const [high, setHigh] = useState<boolean>(() => read());
  useEffect(() => {
    const sync = () => setHigh(read());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  const toggle = useCallback(() => {
    const next = !read();
    try { localStorage.setItem(KEY, next ? 'high' : 'performance'); } catch { /* ignore */ }
    setHigh(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { high, toggle };
}
