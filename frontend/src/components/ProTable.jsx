import { useState } from "react";
import "./ProTable.css";

export default function ProTable({
  columns,
  data,
  loading,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  searchPlaceholder = "Tìm kiếm...",
  onSearch,
  onSort,
  pagination,
  onPaginationChange,
  selectable = false,
  onSelectChange,
  selectedIds = []
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [searchValue, setSearchValue] = useState("");

  const handleSort = (column) => {
    const newDirection = sortConfig.key === column && sortConfig.direction === "asc" ? "desc" : "asc";
    setSortConfig({ key: column, direction: newDirection });
    if (onSort) onSort(column, newDirection);
  };

  const handleSearch = (value) => {
    setSearchValue(value);
    if (onSearch) onSearch(value);
  };

  const handleSelectAll = (e) => {
    if (onSelectChange) {
      if (e.target.checked) {
        onSelectChange(data.map(item => item.id));
      } else {
        onSelectChange([]);
      }
    }
  };

  const handleSelectRow = (id) => {
    if (onSelectChange) {
      const newSelected = selectedIds.includes(id)
        ? selectedIds.filter(sid => sid !== id)
        : [...selectedIds, id];
      onSelectChange(newSelected);
    }
  };

  const isSorted = (column) => sortConfig.key === column;

  if (loading) {
    return (
      <div className="pro-table" style={{ minHeight: "400px" }}>
        <div className="table-loading">
          <div className="spinner"></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="pro-table">
        <div className="table-empty-state">
          <div className="empty-icon">📭</div>
          <h3>Không có dữ liệu</h3>
          <p>Hãy thêm bản ghi mới để bắt đầu</p>
        </div>
      </div>
    );
  }

  const allSelected = data.length > 0 && selectedIds.length === data.length;

  return (
    <div className="pro-table">
      {/* Search Bar */}
      <div className="table-search-bar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
          />
        </div>
        {selectedIds.length > 0 && (
          <div className="selection-info">
            Đã chọn <span className="count">{selectedIds.length}</span> mục
          </div>
        )}
      </div>

      {/* Table Container */}
      <div className="table-container">
        <table className="pro-data-table">
          <thead>
            <tr className="table-header">
              {selectable && (
                <th className="checkbox-col">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={handleSelectAll}
                    className="row-checkbox"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} className={`sortable-col ${isSorted(col.key) ? "sorted" : ""}`}>
                  <div className="col-header" onClick={() => col.sortable !== false && handleSort(col.key)}>
                    <span>{col.label}</span>
                    {col.sortable !== false && (
                      <span className={`sort-icon ${isSorted(col.key) ? (sortConfig.direction === "asc" ? "asc" : "desc") : ""}`}>
                        ⇅
                      </span>
                    )}
                  </div>
                </th>
              ))}
              <th className="actions-col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={item.id || idx} className="table-row">
                {selectable && (
                  <td className="checkbox-col">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => handleSelectRow(item.id)}
                      className="row-checkbox"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={`${item.id}-${col.key}`} className={`cell-${col.type || "text"}`}>
                    {renderCell(item, col)}
                  </td>
                ))}
                <td className="actions-cell">
                  <div className="action-buttons">
                    {onView && (
                      <button
                        className="action-btn view-btn"
                        onClick={() => onView(item)}
                        title="Xem chi tiết"
                      >
                        👁️
                      </button>
                    )}
                    {onEdit && (
                      <button
                        className="action-btn edit-btn"
                        onClick={() => onEdit(item)}
                        title="Chỉnh sửa"
                      >
                        ✏️
                      </button>
                    )}
                    {onStatusChange && (
                      <button
                        className={`action-btn status-btn ${item.status ? "active" : "inactive"}`}
                        onClick={() => onStatusChange(item.id, !item.status)}
                        title={item.status ? "Vô hiệu hóa" : "Kích hoạt"}
                      >
                        {item.status ? "✓" : "✕"}
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="action-btn delete-btn"
                        onClick={() => onDelete(item.id)}
                        title="Xóa"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="table-pagination">
          <div className="pagination-info">
            Hiển thị <span className="count">{data.length}</span> trên <span className="total">{pagination.total || data.length}</span>
          </div>
          <div className="pagination-controls">
            <button
              className="pagination-btn"
              disabled={pagination.page === 1}
              onClick={() => onPaginationChange?.(pagination.page - 1)}
            >
              ← Trước
            </button>
            <span className="page-info">
              Trang {pagination.page} / {pagination.totalPages || 1}
            </span>
            <button
              className="pagination-btn"
              disabled={pagination.page >= (pagination.totalPages || 1)}
              onClick={() => onPaginationChange?.(pagination.page + 1)}
            >
              Sau →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function renderCell(item, col) {
  const value = item[col.key];

  if (col.type === "image") {
    return (
      <img
        src={value || "https://via.placeholder.com/40"}
        alt="thumb"
        className="cell-image"
      />
    );
  }

  if (col.type === "price") {
    return (
      <span className="cell-price">
        {new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
        }).format(value || 0)}
      </span>
    );
  }

  if (col.type === "status") {
    const isActive = value === 1 || value === true || value?.toLowerCase?.() === "active";
    return (
      <span className={`status-badge ${isActive ? "active" : "inactive"}`}>
        {isActive ? "✓ Hoạt động" : "✕ Không hoạt động"}
      </span>
    );
  }

  if (col.type === "date") {
    return (
      <span className="cell-date">
        {new Date(value).toLocaleDateString("vi-VN")}
      </span>
    );
  }

  if (col.type === "badge") {
    const badgeClass = col.badgeClass?.(value) || "badge-default";
    return <span className={`badge ${badgeClass}`}>{value}</span>;
  }

  if (col.render) {
    return col.render(item);
  }

  return <span>{value || "—"}</span>;
}
