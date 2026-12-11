import { useEffect, useState } from 'react';
/** 1분마다 바뀌는 현재 시각 */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 60_000); return () => clearInterval(id); }, []);
  return now;
}
