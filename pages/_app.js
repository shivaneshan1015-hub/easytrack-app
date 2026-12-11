import "../styles/globals.css";
import { AuthProvider } from "../hooks/useAuth";
import { LanguageProvider } from "../lib/i18n";
import DialogHost from "../components/ui/DialogHost";

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Component {...pageProps} />
        <DialogHost />
      </LanguageProvider>
    </AuthProvider>
  );
}