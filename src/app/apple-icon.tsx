import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#3b0a6b",
          borderRadius: 36,
        }}
      >
        <svg width="96" height="96" viewBox="0 0 16 16" fill="none">
          <path
            d="M4 12L12 4M12 4H6.5M12 4V9.5"
            stroke="#00e5ff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
