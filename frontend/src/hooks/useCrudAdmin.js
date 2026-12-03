import { useState, useCallback } from "react";

/**
 * Hook for handling CRUD operations in admin pages
 * @param {Object} api - API client (e.g., productApi, brandApi)
 * @param {String} resourceName - Name for toast messages
 * @param {Function} onSuccess - Optional callback after successful operation
 */
export function useCrudAdmin(api, resourceName = "Dữ liệu", onSuccess) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadItems = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const data = await api.getAll(filters);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(`Lỗi tải ${resourceName}: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  }, [api, resourceName, showToast]);

  const createItem = useCallback(async (data) => {
    setSaving(true);
    try {
      const result = await api.create(data);
      showToast(`Tạo ${resourceName} thành công!`);
      await loadItems();
      onSuccess?.();
      return result;
    } catch (err) {
      const msg = err.response?.data?.message || `Lỗi khi tạo ${resourceName}`;
      showToast(msg, "error");
      throw err;
    } finally {
      setSaving(false);
    }
  }, [api, resourceName, loadItems, showToast, onSuccess]);

  const updateItem = useCallback(async (id, data) => {
    setSaving(true);
    try {
      const result = await api.update(id, data);
      showToast(`Cập nhật ${resourceName} thành công!`);
      await loadItems();
      onSuccess?.();
      return result;
    } catch (err) {
      const msg = err.response?.data?.message || `Lỗi khi cập nhật ${resourceName}`;
      showToast(msg, "error");
      throw err;
    } finally {
      setSaving(false);
    }
  }, [api, resourceName, loadItems, showToast, onSuccess]);

  const deleteItem = useCallback(async (id) => {
    setDeleting(true);
    try {
      await api.delete(id);
      showToast(`Xóa ${resourceName} thành công!`);
      await loadItems();
      onSuccess?.();
    } catch (err) {
      const msg = err.response?.data?.message || `Không thể xóa ${resourceName}`;
      showToast(msg, "error");
      throw err;
    } finally {
      setDeleting(false);
    }
  }, [api, resourceName, loadItems, showToast, onSuccess]);

  const bulkDelete = useCallback(async (ids) => {
    setDeleting(true);
    try {
      const promises = ids.map(id => api.delete(id));
      await Promise.all(promises);
      showToast(`Xóa ${ids.length} ${resourceName} thành công!`);
      setSelectedIds([]);
      await loadItems();
      onSuccess?.();
    } catch (err) {
      showToast("Lỗi khi xóa hàng loạt", "error");
      throw err;
    } finally {
      setDeleting(false);
    }
  }, [api, resourceName, loadItems, showToast, onSuccess]);

  const updateStatus = useCallback(async (id, status) => {
    setSaving(true);
    try {
      await api.update(id, { status: status ? 1 : 0 });
      showToast(`Cập nhật trạng thái thành công!`);
      await loadItems();
      onSuccess?.();
    } catch (err) {
      showToast("Lỗi khi cập nhật trạng thái", "error");
      throw err;
    } finally {
      setSaving(false);
    }
  }, [api, loadItems, showToast, onSuccess]);

  const bulkUpdateStatus = useCallback(async (ids, status) => {
    setSaving(true);
    try {
      const promises = ids.map(id => api.update(id, { status: status ? 1 : 0 }));
      await Promise.all(promises);
      showToast(`Cập nhật trạng thái ${ids.length} mục thành công!`);
      setSelectedIds([]);
      await loadItems();
      onSuccess?.();
    } catch (err) {
      showToast("Lỗi khi cập nhật trạng thái hàng loạt", "error");
      throw err;
    } finally {
      setSaving(false);
    }
  }, [api, loadItems, showToast, onSuccess]);

  return {
    items,
    loading,
    saving,
    deleting,
    toast,
    selectedIds,
    setItems,
    setSelectedIds,
    showToast,
    loadItems,
    createItem,
    updateItem,
    deleteItem,
    bulkDelete,
    updateStatus,
    bulkUpdateStatus
  };
}
