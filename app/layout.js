import "./globals.css";

export const metadata = {
  title: "iOS Calculator",
  description: "iOS 18 high-fidelity scientific calculator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
