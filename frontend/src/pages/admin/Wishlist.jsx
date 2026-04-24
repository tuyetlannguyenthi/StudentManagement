import reviewApi from "../../api/reviewApi"; // Wait, I should use wishlistApi
import wishlistApi from "../../api/wishlistApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Loading from "../../components/Loading";

export default function Wishlist() {
  const { data = [], loading: fetchLoading, refetch } = useFetch(wishlistApi.getAll, []);
  const { remove } = useCrud(wishlistApi);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this item from wishlist?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Wishlists</h1>
          <p style={{ color: "var(--text-muted)" }}>View customer wishlisted products.</p>
        </div>
      </div>

      <AdminTable
        columns={["id", "userId", "productId", "createdAt"]}
        data={data.map(w => ({
            ...w,
            createdAt: new Date(w.createdAt).toLocaleDateString()
        }))}
        onDelete={handleDelete}
      />
    </div>
  );
}