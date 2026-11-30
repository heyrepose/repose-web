"use client";

/** Last resort when the root layout itself fails, so it cannot rely on app styles. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "sans-serif",
          background: "#F3EBDE",
          color: "#000000",
          textAlign: "center",
          padding: "20vh 16px",
        }}
      >
        <h1 style={{ color: "#264A2E" }}>Something went wrong</h1>
        <p>Please try again in a moment.</p>
        <button
          type="button"
          onClick={reset}
          style={{
            minHeight: 44,
            padding: "0 24px",
            border: 0,
            borderRadius: 999,
            background: "#264A2E",
            color: "#FFFFFF",
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
