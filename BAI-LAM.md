# IN4203 - Kiểm tra thực hành - Đề số 01

- Họ và tên: Huỳnh Thị Mỹ Quyên
- MSSV: 0024419635
- Lớp: IN4203

## Phần 1. Chức năng đã làm

Ghi "xong", "một phần" hoặc "chưa làm".

| TT | Chức năng | Kết quả |
|---|---|---|
| 1 | Mở ứng dụng | xong |
| 2 | Thẻ homestay | xong |
| 3 | Danh sách | xong |
| 4 | Tìm kiếm | xong |
| 5 | Chi tiết | xong |
| 6 | Đặt phòng | xong |
| 7 | Xác nhận | xong |
| 8 | Cử chỉ | xong |

## Phần 2. Ý tưởng của em

- Tên chức năng: Thanh điều hướng 3 tab (**Trang chủ**, **Yêu thích**, **Vị trí**) kết hợp bản đồ tương tác hiển thị homestay quanh Trường, ảnh minh họa chi tiết và tự động tính tiền đặt phòng theo số đêm
- Giúp ai, trong việc gì:
  - Giúp sinh viên và khách du lịch xem lại riêng các homestay đã đánh dấu yêu thích, không phải cuộn tìm lại trong danh sách dài.
  - Xem trực quan vị trí Trường ĐH Đồng Tháp và toàn bộ 6 homestay ngay trên bản đồ trong ứng dụng (hoặc mở Google Maps chỉ đường).
  - Xem ảnh minh họa thực tế trong màn hình Chi tiết và biết ngay tổng chi phí dự kiến theo số đêm (kèm tuỳ chọn ăn sáng) trước khi xác nhận đặt phòng.
- Dùng kiến thức của bài nào:
  - Bài 2, 3: Flexbox, `Pressable`, `Image`, tuỳ biến bảng màu và style dùng chung trong `theme.ts`.
  - Bài 4, 7: `Linking` mở Google Maps theo tọa độ `lat`/`lng`, tái sử dụng `distanceKm()` và `SCHOOL` để sắp xếp homestay gần Trường nhất.
  - Bài 5, 6, 8: Quản lý trạng thái với `useState` (`activeTab`, `favorites`, `nights`, `hasBreakfast`), hiển thị danh sách bằng `FlatList`.
  - Bài 9: `Modal` xác nhận thông tin đặt phòng kèm số đêm, ăn sáng và tổng tiền.
  - Bài 10: Nhấn giữ thẻ để thêm/bỏ yêu thích và đồng bộ ngay sang tab **Yêu thích**.
  - Mở rộng: dùng `react-native-webview` (WebView trên mobile / iframe trên web) hiển thị bản đồ Leaflet + OpenStreetMap với ghim tên từng homestay và giao tiếp mở thẳng màn hình Chi tiết khi chạm vào ghim.
- Cách dùng thử (mở màn hình nào, chạm vào đâu):
  1. Ở thanh điều hướng phía dưới có 3 mục: **Trang chủ**, **Yêu thích**, **Vị trí**.
  2. Tại **Trang chủ**: gõ ô tìm kiếm để lọc theo tên; nhấn giữ thẻ để thả tim `♥`, sau đó chuyển sang tab **Yêu thích** để xem lại danh sách đã lưu.
  3. Tại **Vị trí**: xem bản đồ tương tác hiển thị **ĐH Đồng Tháp** và tên cả 6 homestay từ dữ liệu mẫu; chạm vào một ghim → bấm **Xem chi tiết**, hoặc bấm **Google Maps** để tìm homestay thực tế xung quanh Trường, hoặc bấm **Bản đồ** trên từng thẻ để mở vị trí homestay đó trên Google Maps.
  4. Chạm vào một homestay để mở màn hình **Chi tiết** (xem ảnh minh họa lớn, giá, khoảng cách `km`, mô tả và nút **Xem vị trí trên Google Maps**).
  5. Chạm **Đặt phòng**: nhập họ tên, số điện thoại, chọn **Số đêm** (`−`/`+`), bật/tắt **Có ăn sáng** (`+30.000 đ/đêm`) để xem **Tổng tiền** tự động cập nhật, sau đó chạm **Xác nhận đặt phòng** để kiểm tra hộp `Modal`.
