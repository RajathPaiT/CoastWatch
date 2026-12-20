import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import AuthBoundary from "../components/AuthBoundary";
export const metadata = { title: "CoastWatch | Protect our coastlines", description: "Community-powered coastal pollution monitoring." };
export default function RootLayout({ children }) {
return <html lang="en">
  <body>
    <AuthProvider>
      <AuthBoundary>{children}</AuthBoundary>
    </AuthProvider>
  </body>
</html>;
}
