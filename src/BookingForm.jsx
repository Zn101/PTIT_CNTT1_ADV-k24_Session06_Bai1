import {useEffect, useState} from 'react';
import DateInput from './DateInput.jsx';
import TimeInput from './TimeInput.jsx';

const DEFAULT_FORM = {
  roomId: '1',
  owner: 'Nam',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({rooms: initialRooms = [], prefill = null, onRoomsLoaded}) {
  const [rooms, setRooms] = useState(initialRooms);
  const [form, setForm] = useState(() => ({
    ...DEFAULT_FORM,
    ...(prefill ? {roomId: String(prefill.roomId), date: prefill.date} : {}),
  }));
  const [status, setStatus] = useState({type: '', text: ''});

  useEffect(() => {
    if (initialRooms.length > 0) {
      setRooms(initialRooms);
      return;
    }
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        setRooms(data);
        onRoomsLoaded?.(data);
      })
      .catch(() => {
        setStatus({type: 'error', text: 'Không thể tải danh sách phòng họp'});
      });
  }, [initialRooms, onRoomsLoaded]);

  useEffect(() => {
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        roomId: String(prefill.roomId),
        date: prefill.date,
      }));
      setStatus({type: '', text: ''});
    }
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, owner: 'Nam'}),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng thành công'});
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setStatus({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setStatus({type: 'error', text: 'Lỗi kết nối máy chủ, vui lòng thử lại'});
    }
  };

  return (
    <div className="form-card">
      <form onSubmit={submit} className="booking-form">
        <div className="form-group">
          <label htmlFor="booking-room">Phòng</label>
          <select id="booking-room" className="form-control" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="booking-title">Nội dung</label>
          <input
            id="booking-title"
            className="form-control"
            placeholder="Nhập nội dung cuộc họp"
            {...field('title')}
          />
        </div>

        <div className="form-group">
          <label htmlFor="booking-date">Ngày</label>
          <DateInput
            id="booking-date"
            value={form.date}
            onChange={(nextDate) => setForm({...form, date: nextDate})}
            className="form-date-control"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="booking-start">Từ</label>
            <TimeInput
              id="booking-start"
              value={form.startTime}
              onChange={(nextTime) => setForm({...form, startTime: nextTime})}
              className="form-date-control"
            />
          </div>

          <div className="form-group">
            <label htmlFor="booking-end">Đến</label>
            <TimeInput
              id="booking-end"
              value={form.endTime}
              onChange={(nextTime) => setForm({...form, endTime: nextTime})}
              className="form-date-control"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Đặt phòng
          </button>
        </div>

        {status.text && (
          <p className={`form-message ${status.type === 'success' ? 'msg-success' : 'msg-error'}`} role="status">
            {status.text}
          </p>
        )}
      </form>
    </div>
  );
}
