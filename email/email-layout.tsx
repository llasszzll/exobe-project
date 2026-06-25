import { ReactNode } from "react";

interface EmailLayoutProps {
  children: ReactNode;
  title: string;
}

const EmailLayout = ({ children, title }: EmailLayoutProps) => {
  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
      <div style={{ textAlign: "center", padding: "20px 0" }}>
        <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "linear-gradient(135deg, #DC143C, #ff4d6d)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "10px" }}>
          <span style={{ color: "white", fontSize: "24px", fontWeight: "bold" }}>e</span>
        </div>
        <h1 style={{ fontSize: "24px", color: "#0A0A0A", margin: "0" }}>eXobe</h1>
      </div>
      <div style={{ background: "#ffffff", borderRadius: "12px", padding: "30px", border: "1px solid #e5e5e5" }}>
        <h2 style={{ fontSize: "20px", color: "#0A0A0A", margin: "0 0 20px" }}>{title}</h2>
        {children}
      </div>
      <div style={{ textAlign: "center", padding: "20px", color: "#666", fontSize: "12px" }}>
        <p>&copy; 2026 eXobe. All rights reserved.</p>
        <p>Empowering African commerce.</p>
      </div>
    </div>
  );
};

export default EmailLayout;
