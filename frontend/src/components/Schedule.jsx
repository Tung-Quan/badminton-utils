import { useEffect, useState } from 'react';
import api from '../api';

function SessionRow({ s, currentUser, onJoin, onLeave }) {
  const joined = s.participants.some(p => p.userId === currentUser?.id);
  return (
    <tr>
      <td style={{ padding: 6 }}>{new Date(s.date_start).toLocaleString()}</td>
      <td style={{ padding: 6 }}>{s.title}</td>
      <td style={{ padding: 6 }}>{s.location}</td>
      <td style={{ padding: 6 }}>{s.host?.displayName || s.host?.username}</td>
      <td style={{ padding: 6 }}>{s.participants.length}/{s.max_players ?? '-'}</td>
      <td style={{ padding: 6 }}>
        {joined ? (
          <button onClick={()=>onLeave(s.id)}>Leave</button>
        ) : (
          <button onClick={()=>onJoin(s.id)}>Join</button>
        )}
      </td>
    </tr>
  );
}

export default function Schedule({ currentUser }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: '', date_start: '', date_end: '', location: '', max_players: 8 });

  async function load() {
    setLoading(true);
    try {
      const res = await api.get('/api/sessions');
      setSessions(res.data);
    } finally { setLoading(false); }
  }

  useEffect(()=>{ load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!currentUser) return alert('Đăng nhập trước');
    await api.post('/api/sessions', { ...form, hostId: currentUser.id });
    setForm({ title: '', date_start: '', date_end: '', location: '', max_players: 8 });
    await load();
  }

  async function join(id) {
    if (!currentUser) return alert('Đăng nhập trước');
    await api.post(`/api/sessions/${id}/join`, { userId: currentUser.id });
    await load();
  }

  async function leave(id) {
    if (!currentUser) return alert('Đăng nhập trước');
    await api.post(`/api/sessions/${id}/leave`, { userId: currentUser.id });
    await load();
  }

  return (
    <div style={{ padding: 12 }}>
      <h3>Lịch rủ đánh cầu</h3>
      <form onSubmit={handleCreate} style={{ marginBottom: 12, border: '1px dashed #ccc', padding: 8 }}>
        <div style={{ marginBottom: 6 }}><input placeholder="Tiêu đề" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} required /></div>
        <div style={{ marginBottom: 6 }}><input type="datetime-local" value={form.date_start} onChange={e=>setForm({...form, date_start:e.target.value})} required /></div>
        <div style={{ marginBottom: 6 }}><input type="datetime-local" value={form.date_end} onChange={e=>setForm({...form, date_end:e.target.value})} /></div>
        <div style={{ marginBottom: 6 }}><input placeholder="Địa điểm" value={form.location} onChange={e=>setForm({...form, location:e.target.value})} /></div>
        <div style={{ marginBottom: 6 }}><input type="number" placeholder="Số người tối đa" value={form.max_players} onChange={e=>setForm({...form, max_players: Number(e.target.value)})} /></div>
        <button type="submit">Tạo buổi</button>
      </form>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Thời gian</th><th>Tiêu đề</th><th>Địa điểm</th><th>Người tổ chức</th><th>Tham gia</th><th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map(s => <SessionRow key={s.id} s={s} currentUser={currentUser} onJoin={join} onLeave={leave} />)}
        </tbody>
      </table>
    </div>
  );
}
