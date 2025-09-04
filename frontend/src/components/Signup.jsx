import { useState } from 'react';
import api from '../api';

function sanitizeNameToBase(name) {
  return name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '').slice(0,20) || 'user';
}

function generateLocalSuggestion(name) {
  const base = sanitizeNameToBase(name);
  const rand = Math.floor(100 + Math.random() * 900);
  return `${base}${rand}`;
}

export default function Signup({ onCreated }) {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchSuggestions() {
    if (!displayName) {
      setSuggestions([generateLocalSuggestion('user')]);
      return;
    }
    try {
      const res = await api.get('/api/users/suggest', { params: { name: displayName } });
      setSuggestions(res.data.suggestions || []);
      if (res.data.suggestions?.[0]) setUsername(res.data.suggestions[0]);
    } catch (e) {
      setSuggestions([generateLocalSuggestion(displayName)]);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!username) return alert('Chọn username');
    setLoading(true);
    try {
      const res = await api.post('/api/users', { username, displayName });
      onCreated && onCreated(res.data);
    } catch (err) {
      if (err.response?.data?.error === 'username_taken') {
        alert('Username đã có người dùng, thử gợi ý khác.');
        setUsername(generateLocalSuggestion(displayName));
      } else {
        alert('Lỗi tạo user');
      }
    } finally { setLoading(false); }
  }

  return (
    <div style={{ padding: 12, border: '1px solid #eee', marginBottom: 12 }}>
      <h3>Tạo tài khoản nhanh</h3>
      <form onSubmit={handleCreate}>
        <div style={{ marginBottom: 8 }}>
          <label>Họ tên: </label>
          <input value={displayName} onChange={e=>setDisplayName(e.target.value)} />
          <button type="button" onClick={fetchSuggestions} style={{ marginLeft: 8 }}>Gợi ý username</button>
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Username: </label>
          <input value={username} onChange={e=>setUsername(e.target.value)} />
        </div>

        <div style={{ marginBottom: 8 }}>
          {suggestions.map(s => (
            <button key={s} type="button" onClick={()=>setUsername(s)} style={{ marginRight: 6 }}>{s}</button>
          ))}
        </div>

        <div>
          <button type="submit" disabled={loading}>{loading ? 'Đang tạo...' : 'Tạo user'}</button>
        </div>
      </form>
    </div>
  );
}
