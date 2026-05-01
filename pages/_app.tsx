import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { BoothProvider } from "@/lib/BoothContext";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <BoothProvider>
      <Component {...pageProps} />
    </BoothProvider>
  );
}
