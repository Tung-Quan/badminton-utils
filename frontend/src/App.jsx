import { useState } from 'react';
import Signup from './components/Signup';
import Schedule from './components/Schedule';
import CalendarView from './components/CalendarView';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState('table'); // 'table' | 'calendar'

  return (
    <div style={{ padding: 20, fontFamily: 'Inter, Arial, sans-serif' }}>
      <h1>App Cầu Lông</h1>
      {!currentUser ? (
        <Signup onCreated={(u) => setCurrentUser(u)} />
      ) : (
        <div style={{ marginBottom: 12 }}>
          <div>Xin chào <b>{currentUser.displayName || currentUser.username}</b> ({currentUser.username})</div>
          <button onClick={() => setCurrentUser(null)}>Logout</button>
        </div>
      )}

      <div style={{ margin: '12px 0' }}>
        <button onClick={() => setTab('table')} disabled={tab==='table'} style={{ marginRight: 8 }}>Bảng</button>
        <button onClick={() => setTab('calendar')} disabled={tab==='calendar'}>Lịch</button>
      </div>

      {tab === 'table' ? (
        <Schedule currentUser={currentUser} />
      ) : (
        <CalendarView currentUser={currentUser} />
      )}
    </div>
  );
}
