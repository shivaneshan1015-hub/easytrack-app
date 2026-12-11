import { useEffect } from "react";
import "../styles/globals.css";
import { AuthProvider } from "../hooks/useAuth";
import { LanguageProvider } from "../lib/i18n";
import DialogHost from "../components/ui/DialogHost";

export default function App({ Component, pageProps }) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
  }, []);

  return (
    <AuthProvider>
      <LanguageProvider>
        <Component {...pageProps} />
        <DialogHost />
      </LanguageProvider>
    </AuthProvider>
  );
}