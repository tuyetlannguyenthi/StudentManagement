import "./ProConfirmDialog.css";

export default function ProConfirmDialog({
  isOpen,
  title = "Xác nhận",
  message = "Bạn có chắc chắn muốn thực hiện hành động này?",
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  type = "danger",
  onConfirm,
  onCancel,
  loading = false
}) {
  if (!isOpen) return null;

  return (
    <>
      <div className="confirm-backdrop" onClick={onCancel}></div>
      <div className={`confirm-dialog confirm-${type}`}>
        <div className="confirm-icon">
          {type === "danger" && "⚠️"}
          {type === "warning" && "⚡"}
          {type === "info" && "ℹ️"}
          {type === "success" && "✓"}
        </div>
        <h3 className="confirm-title">{title}</h3>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          <button
            className="btn btn-outline"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            className={`btn btn-${type}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Đang xử lý...
              </>
            ) : confirmText}
          </button>
        </div>
      </div>
    </>
  );
}
