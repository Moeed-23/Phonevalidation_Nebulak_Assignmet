import { useState, useEffect } from 'react';
import api from '../lib/api';
import { clearToken, getToken } from '../lib/auth';

export default function useAuth(){
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    const token = getToken();
    if (!token) { setLoading(false); return; }
    api.get('/auth/profile').then(r=> setUser(r.data.user)).catch(()=> { clearToken(); setUser(null); }).finally(()=> setLoading(false));
  }, []);

  return { user, setUser, loading };
}
