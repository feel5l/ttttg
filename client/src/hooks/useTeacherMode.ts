import { useCallback, useEffect, useState } from 'react';

// Teacher notes (model limits, sharing links, the lesson timeline) stay hidden
// from students by default. The choice is stored only on this device; nothing
// is sent to a server and no student data is involved.
const STORAGE_KEY = 'sciencelab_teacher_mode';

function readInitial(): boolean {
  if (typeof window === 'undefined') return false;
  const param = new URLSearchParams(window.location.search).get('teacher');
  if (param === '1') return true;
  if (param === '0') return false;
  try { return window.localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
}

export function useTeacherMode() {
  const [teacher, setTeacher] = useState(readInitial);

  useEffect(() => {
    try {
      if (teacher) window.localStorage.setItem(STORAGE_KEY, '1');
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch { /* storage may be blocked; the mode still works for this visit */ }
  }, [teacher]);

  const toggle = useCallback(() => setTeacher(value => !value), []);
  return { teacher, toggle };
}
