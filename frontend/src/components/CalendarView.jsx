import { useEffect, useMemo, useState } from 'react';
import api from '../api';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import vi from 'date-fns/locale/vi';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = { vi };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales
});

export default function CalendarView({ currentUser }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  const events = useMemo(() => {
    return sessions.map(s => ({
      id: s.id,
      title: s.title + (s.location ? ` @ ${s.location}` : ''),
      start: new Date(s.date_start),
      end: s.date_end ? new Date(s.date_end) : new Date(new Date(s.date_start).getTime() + 2*60*60*1000),
      resource: s
    }));
  }, [sessions]);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get('/api/sessions');
      setSessions(res.data);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function createFromSlot(slotInfo) {
    if (!currentUser) { alert('Hãy tạo user / đăng nhập trước.'); return; }
    const title = window.prompt('Tiêu đề buổi đánh cầu:');
    if (!title) return;
    const location = window.prompt('Địa điểm (tuỳ chọn):') || '';
    const body = {
      title,
      location,
      date_start: slotInfo.start,
      date_end: slotInfo.end,
      hostId: currentUser.id
    };
    await api.post('/api/sessions', body);
    await load();
  }

  async function onSelectEvent(ev) {
    const s = ev.resource;
    const joined = s.participants?.some(p => p.userId === currentUser?.id);
    if (!currentUser) {
      alert(`Buổi: ${s.title}\nĐịa điểm: ${s.location || ''}\nBắt đầu: ${new Date(s.date_start).toLocaleString()}`);
      return;
    }
    const action = joined ? 'leave' : 'join';
    const ok = window.confirm(`${joined ? 'Rời' : 'Tham gia'} buổi này?`);
    if (!ok) return;
    await api.post(`/api/sessions/${s.id}/${action}`, { userId: currentUser.id });
    await load();
  }

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <b>Lịch tháng</b> {loading ? '(đang tải...)' : ''}
      </div>
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: 600 }}
        defaultView={Views.MONTH}
        views={[Views.MONTH, Views.WEEK, Views.DAY]}
        selectable
        onSelectSlot={createFromSlot}
        onSelectEvent={onSelectEvent}
        popup
        culture="vi"
      />
    </div>
  );
}
