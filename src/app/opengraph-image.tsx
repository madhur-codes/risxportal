import { ImageResponse } from "next/og";

export const alt = "RISX Portal — Digital & Social Media Services";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#050505",
          backgroundImage:
            "radial-gradient(circle at 88% 15%, rgba(0, 229, 255, 0.24) 0%, transparent 55%), radial-gradient(circle at 12% 88%, rgba(59, 10, 107, 0.85) 0%, transparent 60%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 52,
              height: 52,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#3b0a6b",
              borderRadius: 14,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 16 16" fill="none">
              <path
                d="M4 12L12 4M12 4H6.5M12 4V9.5"
                stroke="#00e5ff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: 1 }}>
            RISX <span style={{ color: "#00e5ff", marginLeft: 6 }}>Portal</span>
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1.5,
            }}
          >
            Digital & Social Media Services
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 28,
              color: "#b4b0c7",
              lineHeight: 1.4,
            }}
          >
            Account recovery, security setup, creator support, Razorpay checkout, and live order tracking.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: 24,
            fontSize: 22,
            color: "#b4b0c7",
          }}
        >
          <span style={{ color: "#00e5ff", fontWeight: 600 }}>risxportal.in</span>
          <span>Secure · Fast · 24/7 Support</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
