import {useEffect, useState} from 'react';
import {formatDateVN} from './dateUtils.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetch('/api/bookings?owner=Nam')
      .then((response) => {
        if (!response.ok) throw new Error('Lỗi tải dữ liệu');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setBookings(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Không thể tải danh sách lịch đặt phòng.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!pendingCancel) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        setPendingCancel(null);
        setCancelError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingCancel, submitting]);

  const askCancel = (booking) => {
    setCancelError('');
    setPendingCancel(booking);
  };

  const closeModal = () => {
    if (submitting) return;
    setPendingCancel(null);
    setCancelError('');
  };

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setSubmitting(true);
    setCancelError('');
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setCancelError(result.error || 'Không thể hủy lịch đặt phòng.');
        setSubmitting(false);
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === pendingCancel.id ? {...item, status: 'cancelled'} : item)),
      );
      setPendingCancel(null);
      setSubmitting(false);
    } catch {
      setCancelError('Lỗi kết nối máy chủ, vui lòng thử lại.');
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">
        Lịch của tôi
      </h1>

      {error && <p className="msg-error">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p className="empty-state">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-text">{booking.roomName}</p>
                <p className="card-text">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="badge-wrap">
                  <span className={`badge ${isCancelled ? 'badge-cancelled' : 'badge-booked'}`}>
                    {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button type="button" className="btn-cancel" onClick={() => askCancel(booking)}>
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch họp <strong>"{pendingCancel.title}"</strong> tại{' '}
              <strong>{pendingCancel.roomName}</strong> ngày{' '}
              <strong>{formatDateVN(pendingCancel.date)}</strong> ({pendingCancel.startTime}–
              {pendingCancel.endTime}) không?
            </p>
            {cancelError && <p className="msg-error">{cancelError}</p>}
            <div className="modal-actions">
              <button type="button" className="btn-neutral" onClick={closeModal} disabled={submitting}>
                Không hủy
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={confirmCancel}
                disabled={submitting}
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
