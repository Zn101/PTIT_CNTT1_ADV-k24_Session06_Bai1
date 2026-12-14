# Quy ước dự án Đặt phòng họp (AGENTS.md)

Tham khảo bố cục hai màn mới tại `docs/design/rooms.png` và `docs/design/my-bookings.png` (chỉ tham khảo bố cục và kiểu dáng, không chép dữ liệu giả trong ảnh). Khi phát triển tính năng, bắt buộc tuân thủ 10 quyết định sau (mỗi quyết định đều kiểm tra trực tiếp trên web):

1. **Điều hướng 3 màn hình:** Thanh đầu trang gồm tiêu đề `Đặt phòng họp` và 3 mục chuyển màn: `Đặt phòng` (giữ màn biểu mẫu đặt phòng hiện có), `Phòng họp`, `Lịch của tôi`.
2. **Màu chủ đạo `#b3121b`:** Dùng màu đỏ `#b3121b` cho tiêu đề thương hiệu, chữ và gạch chân của mục điều hướng đang chọn, cùng nền của các nút hành động chính (`Đặt phòng`, `Đặt phòng này`); nút `Hủy lịch` dùng nền trắng, viền và chữ `#b3121b`.
3. **Định dạng ngày giờ:** Mọi ngày hiển thị cho người dùng trên giao diện viết dạng `DD/MM/YYYY` (ví dụ `14/12/2026`), dữ liệu lưu trữ và trao đổi qua API giữ nguyên định dạng `YYYY-MM-DD` (ví dụ `2026-12-14`); mọi giờ hiển thị và các ô chọn/nhập giờ đều dùng hệ 24 giờ `HH:mm` (ví dụ `09:00`, `14:30`), không hiển thị `AM`/`PM` phụ thuộc locale của trình duyệt.
4. **Danh sách dạng thẻ (card):** Danh sách trên mọi màn hình (`Phòng họp`, `Lịch của tôi`) đều trình bày bằng lưới thẻ (card) tự co giãn trên màn hình nhỏ, không dùng thẻ `<table>`.
5. **Màn "Phòng họp":** Có bộ chọn ngày đang xem (hiển thị ngày dạng `DD/MM/YYYY`) và hiển thị thẻ cho từng phòng gồm tên phòng, `Sức chứa: <số> người`, tình trạng các khung giờ đã đặt (chỉ tính lịch chưa hủy) trong ngày đó hoặc `Còn trống cả ngày`, kèm nút `Đặt phòng này` để đặt cho đúng phòng và ngày đang chọn.
6. **Xác nhận trước khi hủy:** Khi bấm `Hủy lịch` ở màn `Lịch của tôi`, phải hiện thông báo/hộp thoại hỏi xác nhận trước; nếu chọn không hủy thì giữ nguyên trạng thái lịch.
7. **Hủy mềm (giữ bản ghi, đổi trạng thái):** Khi xác nhận hủy lịch, không xóa dòng dữ liệu mà cập nhật trạng thái thành đã hủy: thẻ lịch vẫn nằm trong `Lịch của tôi` với nhãn `Đã hủy` (màu xám) và ẩn nút `Hủy lịch` (lịch còn hiệu lực có nhãn `Đã đặt` màu xanh và nút `Hủy lịch`); đồng thời khung giờ đã hủy được giải phóng để người khác đặt lại và không còn hiện là đã đặt ở màn `Phòng họp`.
8. **Một người dùng cố định `Nam`, không dữ liệu giả:** Chưa làm đăng nhập hay chuyển đổi tài khoản; đặt phòng và xem `Lịch của tôi` áp dụng cho người dùng `Nam` dựa trên dữ liệu thật từ cơ sở dữ liệu (không hiện lịch của người khác trong `Lịch của tôi`, không chép lịch mẫu giả như `"Ôn tập sprint"` từ ảnh mockup).
9. **Không quản lý danh mục phòng:** Phòng họp do bộ phận hành chính quản lý cố định; giao diện không có nút hay chức năng thêm, sửa, xóa phòng họp.
10. **Ngôn ngữ tiếng Việt:** Toàn bộ nhãn giao diện, trạng thái, câu hỏi xác nhận và thông báo thành công/lỗi hiển thị cho người dùng đều viết bằng tiếng Việt.
