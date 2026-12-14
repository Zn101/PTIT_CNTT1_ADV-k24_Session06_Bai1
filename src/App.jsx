import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';

const TABS = [
  {id: 'book', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

export default function App() {
  const [activeTab, setActiveTab] = useState('book');
  const [rooms, setRooms] = useState([]);
  const [selectedDate, setSelectedDate] = useState('2026-12-14');
  const [prefill, setPrefill] = useState(null);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) setRooms(data);
      })
      .catch(() => {});
  }, []);

  const handleBookRoom = (roomId, date) => {
    setPrefill({roomId: String(roomId), date, stamp: Date.now()});
    setActiveTab('book');
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-inner">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="main-nav" aria-label="Điều hướng chính">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`nav-link ${isActive ? 'active' : ''}`.trim()}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'book' && (
          <section aria-labelledby="book-heading">
            <h1 id="book-heading" className="page-title">
              Đặt phòng
            </h1>
            <BookingForm rooms={rooms} prefill={prefill} onRoomsLoaded={setRooms} />
          </section>
        )}

        {activeTab === 'rooms' && (
          <RoomsView
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onBookRoom={handleBookRoom}
          />
        )}

        {activeTab === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
