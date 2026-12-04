import { ImageResponse } from "next/og";

export const alt =
  "B2byte Software Engineering — Desenvolvimento de Software Sob Medida";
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
          padding: "72px 80px",
          background:
            "radial-gradient(circle at 80% 20%, #1E1B4B 0%, #0B0F1A 65%)",
          color: "#F5F7FF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "15px",
              background: "#16143D",
              border: "1px solid #8B7CF6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="36" height="36" viewBox="0 0 160 160" fill="none">
              <path
                d="M84 72 L127 97 C134 101 134 111 127 115 L114 118 L73 91 Z"
                fill="#5B3DF5"
              />
              <path
                d="M127 97 C134 101 134 111 127 115 L77 144 C71 147 64 147 58 144 L44 135 C40 133 40 127 44 125 L55 119 L69 127 L114 101 Z"
                fill="#7C5CFF"
              />
              <path
                d="M57 22 C63 18 71 18 77 22 L127 51 C132 54 133 60 130 64 L117 72 L67 43 L52 34 C49 32 49 27 57 22 Z"
                fill="#A78BFA"
              />
              <path
                d="M22 47 C22 41 28 38 34 41 L42 46 C44 47 45 50 45 53 L45 104 L22 108 Z"
                fill="#5046E5"
              />
              <path
                d="M22 104 L115 50 C123 46 132 51 132 60 C132 64 130 68 126 70 L37 121 C29 126 22 120 22 111 Z"
                fill="#8B7CF6"
              />
            </svg>
          </div>
          <span
            style={{
              fontSize: "26px",
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            B2byte Software Engineering
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.04em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Tecnologia que faz seu</span>
            <span style={{ color: "#8B7CF6" }}>negócio ir mais longe.</span>
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#A9B0C5",
              lineHeight: 1.45,
            }}
          >
            Sites, sistemas sob medida, automações e produtos SaaS desenvolvidos
            com engenharia de verdade.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#C7C1FF",
          }}
        >
          <span>b2byte.com</span>
          <span>Brasília, Brasil</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
