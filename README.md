# BioMorph 3D — Mô hình hóa & Giải phẫu Tương tác Đa Mẫu vật

Ứng dụng WebGL 3D tương tác phục vụ học tập giải phẫu người và động vật đa loài trên bàn giải phẫu ảo.

## Tính năng chính
- **Đa mẫu vật & Biến thể**:
  - **Người trưởng thành** (*BodyParts3D 4.0* — 2.234 lưới cấu trúc chọn riêng lẻ, 15 hệ giải phẫu).
  - **Người — Biến thể Trẻ em** (biến đổi hình thái nhi khoa trên lưới BodyParts3D).
  - **Động vật thật CT Scan / Écorché** (*Vet-Atlas* — Chó, Mèo, Bò, Ngựa với danh pháp Latinh NAV & bệnh lý thú y).
  - **Động vật so sánh tiến hóa**: Chim bồ câu, Ếch đồng (lưỡng cư), Thằn lằn (bò sát), Cá vây tia.
  - **Nạp mô hình `.glb`/`.gltf` ngoài**: Kéo thả trực tiếp vào trình duyệt để đặt lên bàn giải phẫu.
- **Công cụ giải phẫu chuyên sâu**:
  - Bàn giải phẫu inox y khoa (`Bàn giải phẫu` / `Tư thế đứng`).
  - Ẩn/hiện & điều chỉnh độ mờ 6 nhóm hệ cơ quan, X-Ray Fresnel, Wireframe.
  - Mặt cắt 3D theo 3 trục (`Dọc X`, `Ngang Y`, `Trán Z`), Exploded View tách rời bộ phận.
  - **Bút vẽ trực tiếp trên 3D**, **Ghim chú thích 3D** (xuất/nhập JSON), **So sánh Song song 2 mẫu vật**, **Quiz kiểm tra kiến thức 3D**, và **Video tham khảo nhúng**.

## Chạy cục bộ
```bash
npm install
npm run dev
```

## Bản quyền & Ghi nhận nguồn dữ liệu
- **BodyParts3D 4.0** (CC BY 4.0) — tích hợp qua kiến trúc [ashemag/human-atlas](https://github.com/ashemag/human-atlas) (MIT).
- **Vet-Atlas** (MIT code / CC BY-SA 4.0 content) — [Ketbome/vet-atlas](https://github.com/Ketbome/vet-atlas).
