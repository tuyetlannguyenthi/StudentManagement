# 🎨 Admin Interface Redesign - Hướng Dẫn Sử Dụng

## ✨ Cải Tiến Chính

Giao diện quản trị đã được thiết kế lại theo tiêu chuẩn chuyên nghiệp, tương tự như các platform bán hàng hàng đầu (HShop, Shopee, Tiki).

### 📦 Components Mới

#### 1. **ProTable** - Bảng dữ liệu chuyên nghiệp
- ✅ Tìm kiếm theo từ khóa
- ✅ Sắp xếp cột (sorting)
- ✅ Chọn hàng loạt (multi-select)
- ✅ Thao tác hàng loạt (bulk actions)
- ✅ Phân trang (pagination)
- ✅ Trạng thái động (status badges)
- ✅ Định dạng dữ liệu: giá tiền, ảnh, ngày tháng, v.v.

```jsx
<ProTable
  columns={COLUMNS}
  data={items}
  loading={loading}
  onEdit={handleEdit}
  onDelete={handleDelete}
  onStatusChange={handleStatusChange}
/>
```

#### 2. **ProModal** - Modalform hiện đại
- ✅ Responsive design
- ✅ Smooth animation
- ✅ Size variants: sm, md, lg, xl
- ✅ Loading states
- ✅ Form validation

```jsx
<ProModal
  isOpen={showModal}
  title="Thêm sản phẩm mới"
  onSubmit={handleSave}
  onClose={() => setShowModal(false)}
  loading={saving}
/>
```

#### 3. **ProConfirmDialog** - Dialog xác nhận
- ✅ 4 loại: danger, warning, info, success
- ✅ Icon động
- ✅ Custom text
- ✅ Loading state

```jsx
<ProConfirmDialog
  isOpen={!!delConfirm}
  title="Xác nhận xóa?"
  message="Hành động này không thể hoàn tác"
  type="danger"
  onConfirm={handleDelete}
  onCancel={() => setDelConfirm(null)}
/>
```

#### 4. **useCrudAdmin** - Hook CRUD toàn năng
Xử lý tự động: create, update, delete, status change, bulk operations

```jsx
const crud = useCrudAdmin(api, "tên tài nguyên");

// Các method có sẵn:
crud.loadItems()        // Tải dữ liệu
crud.createItem(data)   // Tạo mới
crud.updateItem(id, data) // Cập nhật
crud.deleteItem(id)     // Xóa
crud.bulkDelete(ids)    // Xóa hàng loạt
crud.updateStatus(id, status) // Thay đổi trạng thái
crud.showToast(msg, type) // Hiển thị thông báo
```

---

## 🎯 Các Trang Đã Cập Nhật

### ✅ Sản Phẩm (Products)
**Tính năng:**
- Xem thống kê: tổng sản phẩm, đang bán, sắp hết hàng, hết hàng
- Tìm kiếm theo tên hoặc mô tả
- Thêm/sửa/xóa sản phẩm
- Upload hình ảnh kéo thả
- Quản lý giá, tồn kho, danh mục, thương hiệu
- Thay đổi trạng thái (Đang bán / Ngừng bán)

**Giao diện:**
- 📊 Thẻ thống kê với biểu tượng và màu sắc
- 🔍 Thanh tìm kiếm nhanh
- 📋 Bảng với 6 cột chính
- 🖼️ Preview hình ảnh trong bảng
- 💰 Định dạng giá tiền tự động

### ✅ Thương Hiệu (Brands)
**Tính năng:**
- Xem thống kê: tổng thương hiệu, đang hợp tác, ngừng hợp tác
- Tìm kiếm theo tên hoặc quốc gia
- Thêm/sửa/xóa thương hiệu
- Quản lý mô tả, quốc gia, trạng thái

**Giao diện:**
- 📊 Thẻ thống kê chuyên nghiệp
- 🎨 Avatar với chữ cái đầu (gradient background)
- 📝 Form modal có cấu trúc rõ ràng

---

## 🔧 Hướng Dẫn Cập Nhật Các Trang Khác

### Để cập nhật trang mới, làm theo các bước:

1. **Import các component và hook:**
```jsx
import ProConfirmDialog from "../../../components/ProConfirmDialog";
import { useCrudAdmin } from "../../../hooks/useCrudAdmin";
```

2. **Khởi tạo CRUD hook:**
```jsx
const crud = useCrudAdmin(yourApi, "tên tài nguyên");
```

3. **Thêm các state cần thiết:**
```jsx
const [showModal, setShowModal] = useState(false);
const [form, setForm] = useState(EMPTY_FORM);
const [delConfirm, setDelConfirm] = useState(null);
const [search, setSearch] = useState("");
```

4. **Load dữ liệu khi component mount:**
```jsx
useEffect(() => {
  crud.loadItems();
}, []);
```

5. **Tạo hàm xử lý:**
```jsx
const handleSave = async () => {
  // Validation
  try {
    if (form.id) {
      await crud.updateItem(form.id, form);
    } else {
      await crud.createItem(form);
    }
    setShowModal(false);
    await crud.loadItems();
  } catch (e) {
    crud.showToast(e?.response?.data?.message || "Lỗi", "error");
  }
};
```

6. **Render UI với component mới:**
- Thêm thẻ thống kê (stat cards)
- Thanh tìm kiếm
- Bảng hiển thị dữ liệu
- Modal cho add/edit
- Confirm dialog cho delete

---

## 🎨 Màu Sắc & Styling

```css
/* Colors */
Primary: #3b82f6 (Blue)
Success: #10b981 (Green)
Warning: #f59e0b (Amber)
Danger: #ef4444 (Red)

/* Backgrounds */
Light: #f9fafb, #f3f4f6
Card: #ffffff
Border: #e5e7eb, #d1d5db
```

---

## 📱 Tính Năng Responsive

Tất cả các component đều responsive, tối ưu cho:
- 💻 Desktop (1920px+)
- 🖥️ Laptop (1366px - 1920px)
- 📱 Tablet (768px - 1024px)
- 📲 Mobile (320px - 767px)

---

## 🚀 Tiếp Theo Sẽ Cập Nhật

- [ ] Categories (Danh mục)
- [ ] Orders (Đơn hàng) - Với trạng thái: Pending, Processing, Shipped, Delivered, Cancelled
- [ ] Reviews (Đánh giá) - Với filtering bằng rating
- [ ] Vouchers (Mã giảm giá) - Với quản lý thời hạn
- [ ] Users (Người dùng) - Với role management
- [ ] Dashboard - Cải thiện thêm biểu đồ

---

## 💡 Mẹo Sử Dụng

1. **Tìm kiếm nhanh:** Nhấn Ctrl+F để focus vào ô tìm kiếm
2. **Thao tác hàng loạt:** Chọn multiple items và thực hiện action
3. **Xem chi tiết:** Click icon 👁️ trong bảng
4. **Chỉnh sửa:** Click icon ✏️
5. **Xóa:** Click icon 🗑️ (sẽ hiển thị xác nhận)
6. **Thay đổi trạng thái:** Click icon ✓/✕ trong hàng

---

## 🐛 Troubleshooting

**Lỗi: Component không hiển thị**
- Kiểm tra import
- Kiểm tra path files
- Clear browser cache

**Lỗi: API error**
- Kiểm tra backend API
- Kiểm tra network tab
- Kiểm tra API response format

**Lỗi: State không update**
- Dùng spread operator cho state
- Kiểm tra dependency array trong useEffect
- Kiểm tra async/await

---

## 📞 Support

Nếu có vấn đề, hãy:
1. Kiểm tra console (F12)
2. Kiểm tra Network tab
3. Đọc error message
4. Check Backend API

Chúc bạn sử dụng tốt! 🎉
