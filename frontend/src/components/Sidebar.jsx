import { Link, useLocation } from "react-router-dom";

const menu = [
  { name: "Dashboard", path: "/admin" },
  { name: "Products", path: "/admin/products" },
  { name: "Product Images", path: "/admin/product-images" },
  { name: "Categories", path: "/admin/categories" },
  { name: "Brands", path: "/admin/brands" },
  { name: "Users", path: "/admin/users" },
  { name: "Orders", path: "/admin/orders" },
  { name: "Cart", path: "/admin/cart" },
  { name: "Voucher", path: "/admin/voucher" },
  { name: "Wishlist", path: "/admin/wishlist" },
  { name: "Review", path: "/admin/review" },
  { name: "Rarity", path: "/admin/rarity" },
  { name: "Payment", path: "/admin/payment" },
  { name: "Address", path: "/admin/address" },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div style={container}>
      <h2 style={{ color: "#38bdf8", marginBottom: 20 }}>
        ADMIN
      </h2>

      {menu.map((item) => {
        const active = location.pathname === item.path;

        return (
          <Link
            key={item.path}
            to={item.path}
            style={{
              ...link,
              background: active ? "#38bdf8" : "#0f172a",
              color: active ? "black" : "white",
              fontWeight: active ? "bold" : "normal"
            }}
          >
            {item.name}
          </Link>
        );
      })}
    </div>
  );
}

const container = {
  width: 250,
  background: "#020617",
  padding: 20,
  borderRight: "1px solid #1e293b",
  height: "100vh",
  position: "sticky",
  top: 0
};

const link = {
  display: "block",
  marginBottom: 10,
  textDecoration: "none",
  padding: "10px",
  borderRadius: "8px",
  transition: "0.2s"
};