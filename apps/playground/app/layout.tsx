import type { ReactNode } from "react";

export const metadata = {
  title: "JSONLens Playground (beta)",
  description: "Interim harness for live-testing @jsonlens/react during development",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
