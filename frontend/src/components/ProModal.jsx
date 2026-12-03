import "./ProModal.css";

export default function ProModal({
  isOpen,
  title,
  onClose,
  onSubmit,
  children,
  submitText = "Lưu",
  cancelText = "Hủy",
  loading = false,
  size = "md"
}) {
  if (!isOpen) return null;

  return (
    <>
      <div className="pro-modal-backdrop" onClick={onClose}></div>
      <div className={`pro-modal pro-modal-${size}`}>
        <div className="pro-modal-header">
          <h2 className="pro-modal-title">{title}</h2>
          <button className="pro-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="pro-modal-body">
          {children}
        </div>
        <div className="pro-modal-footer">
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>
            {cancelText}
          </button>
          <button className="btn btn-primary" onClick={onSubmit} disabled={loading}>
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Đang lưu...
              </>
            ) : submitText}
          </button>
        </div>
      </div>
    </>
  );
}
