import {useState, useEffect, useCallback, useRef} from 'react';
import {request} from '../services/authService.js';

export function useCourse(userId) {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const reload = useCallback(async () => {
    const result = await request('/course');
    if (result.state) setData({...result.state, offset: result.time - Date.now()});
    setMessage(result.error || '');
  }, [userId]);
  useEffect(() => {
    reload();
    window.addEventListener('focus', reload);
    return () => window.removeEventListener('focus', reload);
  }, [reload]);
  async function submit(payload) {
    if (!data || sending.current) return;
    sending.current = true;
    setBusy(true);
    try {
      const result = await request('/course','POST',{...payload, version:data.version});
      if (result.state) setData({...result.state,offset:result.time-Date.now()});
      setMessage(result.error || result.feedback || '');
      return result;
    } finally { sending.current = false; setBusy(false); }
  }
  return {data, busy, message, submit, reload};
}
