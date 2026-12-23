import { ImageResponse } from "next/og";

export const alt = "KRobo — Portfolio và cửa hàng sản phẩm số";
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
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f7f9fc",
          color: "#172333",
          padding: "72px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "64px",
            height: "64px",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "14px",
            background: "#2855d9",
            color: "white",
            fontSize: "34px",
            fontWeight: 700,
          }}
        >
          K
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "76px", fontWeight: 700, letterSpacing: "-5px" }}>
            KRobo
          </div>
          <div style={{ color: "#4d5b6c", fontSize: "30px" }}>
            Portfolio và cửa hàng sản phẩm số
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
