import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  if (!raw) return {};
  return JSON.parse(raw);
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    const date = url.searchParams.get('date');
    if (!date) {
      return send(response, 200, rooms);
    }
    const activeBookings = db
      .prepare(
        `SELECT id, room_id AS roomId, start_time AS startTime, end_time AS endTime
         FROM bookings
         WHERE date = ? AND status != 'cancelled'
         ORDER BY start_time ASC, id ASC`,
      )
      .all(date);
    const roomsWithBookings = rooms.map((room) => ({
      ...room,
      bookings: activeBookings.filter((booking) => booking.roomId === room.id),
    }));
    return send(response, 200, roomsWithBookings);
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    let sql = `
      SELECT
        b.id,
        b.room_id AS roomId,
        r.name AS roomName,
        b.owner,
        b.title,
        b.date,
        b.start_time AS startTime,
        b.end_time AS endTime,
        b.status
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
      WHERE 1 = 1
    `;
    const params = [];
    if (owner) {
      sql += ' AND b.owner = ?';
      params.push(owner);
    }
    if (date) {
      sql += ' AND b.date = ?';
      params.push(date);
    }
    sql += ' ORDER BY b.date ASC, b.start_time ASC, b.id ASC';
    return send(response, 200, db.prepare(sql).all(...params));
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const {roomId, owner, title, date, startTime, endTime} = payload;
    const cleanOwner = typeof owner === 'string' ? owner.trim() : '';
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    const numericRoomId = Number(roomId);

    if (
      !numericRoomId ||
      !cleanOwner ||
      !cleanTitle ||
      !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !startTime ||
      !endTime ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
    if (!room) {
      return send(response, 400, {error: 'Phòng họp không tồn tại'});
    }

    const clash = db
      .prepare(
        "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?",
      )
      .get(numericRoomId, date, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const result = db
      .prepare(
        "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
      )
      .run(numericRoomId, cleanOwner, cleanTitle, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)(?:\/cancel)?$/);
  if (cancelMatch && (request.method === 'PATCH' || (request.method === 'POST' && url.pathname.endsWith('/cancel')))) {
    const bookingId = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    return send(response, 200, {ok: true, id: bookingId, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
