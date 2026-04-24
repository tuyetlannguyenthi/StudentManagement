import cartApi from "../../api/cartApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Loading from "../../components/Loading";

export default function Cart() {
  const { data = [], loading: fetchLoading, refetch } = useFetch(cartApi.getAll, []);
  const { remove } = useCrud(cartApi);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to clear this cart?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Active Carts</h1>
          <p style={{ color: "var(--text-muted)" }}>Monitor active customer shopping carts.</p>
        </div>
      </div>

      <AdminTable
        columns={["id", "userId", "createdAt"]}
        data={data.map(c => ({
            ...c,
            createdAt: new Date(c.createdAt).toLocaleDateString()
        }))}
        onDelete={handleDelete}
      />
    </div>
  );
}