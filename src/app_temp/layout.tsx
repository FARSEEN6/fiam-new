import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import AuthProvider from "../components/layout/AuthProvider";
import ThemeProvider from "../components/layout/ThemeProvider";
import CartDrawer from "../components/shop/CartDrawer";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="font-sans antialiased bg-white dark:bg-black text-black dark:text-white transition-colors duration-300"
      >
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <CartDrawer />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: 'var(--toast-bg, #fff)',
                  color: 'var(--toast-color, #000)',
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
