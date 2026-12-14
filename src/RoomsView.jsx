import {useEffect, useState} from 'react';
import {formatDateVN} from './dateUtils.js';

export default function RoomsView({selectedDate, onDateChange, onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Lỗi tải dữ liệu');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Không thể tải danh sách phòng họp.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker sẽ dùng hành vi mặc định
    }
  };

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">
        Phòng họp
      </h1>

      <div className="toolbar">
        <div className="date-input-wrap date-pill">
          <label htmlFor="rooms-date-picker" className="date-input-display">
            Ngày: {formatDateVN(selectedDate)}
          </label>
          <input
            id="rooms-date-picker"
            type="date"
            className="date-native-input"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) {
                onDateChange(event.target.value);
              }
            }}
            onClick={openPicker}
          />
        </div>
      </div>

      {error && <p className="msg-error">{error}</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => {
            const bookings = Array.isArray(room.bookings) ? room.bookings : [];
            const statusText =
              bookings.length > 0
                ? `${bookings.map((b) => `${b.startTime}–${b.endTime}`).join(', ')} đã đặt`
                : 'Còn trống cả ngày';

            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-text">Sức chứa: {room.capacity} người</p>
                <p className="card-text">{statusText}</p>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
