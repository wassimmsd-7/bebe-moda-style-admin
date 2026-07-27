import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RouteProtegee } from "./components/RouteProtegee";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Produits } from "./pages/Produits";
import { Stock } from "./pages/Stock";
import { Commandes } from "./pages/Commandes";
import { Fournisseurs } from "./pages/Fournisseurs";
import { Reassort } from "./pages/Reassort";
import { Saisonnier } from "./pages/Saisonnier";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/connexion" element={<Login />} />
          <Route
            path="/"
            element={
              <RouteProtegee>
                <Layout />
              </RouteProtegee>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="produits" element={<Produits />} />
            <Route path="stock" element={<Stock />} />
            <Route path="reassort" element={<Reassort />} />
            <Route path="saisonnier" element={<Saisonnier />} />
            <Route path="fournisseurs" element={<Fournisseurs />} />
            <Route path="commandes" element={<Commandes />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
