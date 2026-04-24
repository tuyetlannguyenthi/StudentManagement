import { Link, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";

export default function UserLayout() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#020617" }}>
      {/* NAVBAR */}
      <nav 
        style={{ 
          height: 80, 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between", 
          padding: "0 5%",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          transition: "all 0.3s ease",
          background: isScrolled ? "rgba(2, 6, 23, 0.9)" : "transparent",
          backdropFilter: isScrolled ? "blur(10px)" : "none",
          borderBottom: isScrolled ? "1px solid rgba(255,255,255,0.1)" : "none"
        }}
      >
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ 
            width: 35, 
            height: 35, 
            background: "linear-gradient(135deg, #38bdf8, #818cf8)", 
            borderRadius: "50%" 
          }} />
          <span style={{ fontSize: 24, fontWeight: 800, color: "white", letterSpacing: -1 }}>CARD<span style={{ color: "#38bdf8" }}>STORE</span></span>
        </Link>

        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          {["Home", "Shop", "Collections", "About"].map(item => (
            <Link key={item} to="/" style={{ color: "var(--text-muted)", fontWeight: 500, fontSize: 15, transition: "color 0.2s" }} className="nav-link">
              {item}
            </Link>
          ))}
        </div>

        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
           <button style={{ background: "transparent", color: "white" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
           </button>
           <Link to="/admin" style={{ 
              padding: "10px 20px", 
              background: "white", 
              color: "black", 
              borderRadius: 30, 
              fontSize: 14, 
              fontWeight: 600,
              boxShadow: "0 10px 20px rgba(255,255,255,0.1)"
           }}>
              Admin Panel
           </Link>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer style={{ background: "#010409", padding: "64px 5% 32px", borderTop: "1px solid var(--border)" }}>
         <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 40, marginBottom: 64 }}>
            <div>
               <h3 style={{ color: "white", marginBottom: 20 }}>CARDSTORE</h3>
               <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>The ultimate destination for premium card collections and rare artifacts.</p>
            </div>
            {["Shop", "Support", "Company"].map(cat => (
               <div key={cat}>
                  <h4 style={{ color: "white", marginBottom: 20, fontSize: 16 }}>{cat}</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                     {[1,2,3].map(i => <a key={i} href="#" style={{ color: "var(--text-muted)", fontSize: 14 }}>Link {i}</a>)}
                  </div>
               </div>
            ))}
         </div>
         <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 32, display: "flex", justifyContent: "space-between", color: "var(--text-muted)", fontSize: 13 }}>
            <p>© 2024 CARDSTORE. All rights reserved.</p>
            <div style={{ display: "flex", gap: 24 }}>
               <span>Privacy Policy</span>
               <span>Terms of Service</span>
            </div>
         </div>
      </footer>

      <style>{`
        .nav-link:hover { color: white !important; }
      `}</style>
    </div>
  );
}
