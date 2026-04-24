import { useEffect, useState } from "react";
import AdminTable from "../../components/AdminTable";
import { getProducts } from "../../api/productApi";

export default function Products() {
  const [data, setData] = useState([]);

  useEffect(() => {
    getProducts().then(res => setData(res.data));
  }, []);

  const columns = ["id", "name", "price", "quantity"];

  return (
    <div>
      <h3>Products</h3>
      <AdminTable columns={columns} data={data} />
    </div>
  );
}