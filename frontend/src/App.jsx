import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Login from "./pages/Login";
import RealVault from "./pages/RealVault";
import DecoyVault from "./pages/DecoyVault";
import Admin from "./pages/Admin";
import Landing from "./pages/Landing";

const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  { path: "/vault/real", element: <RealVault /> },
  { path: "/vault/decoy", element: <DecoyVault /> },
  { path: "/admin", element: <Admin /> },
  { path: "/login", element: <Login /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}