import React, { ReactNode } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import Index from "./components/super-admin/page.tsx";
import Loading from "./components/super-admin/loading.tsx";

import { Toaster } from "./ui/toaster";
import { Toaster as Sonner } from "./ui/sonner";
import { TooltipProvider } from "./ui/tooltip";

// Protected Route Component
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const isAuthenticated = localStorage.getItem('adminToken');
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

type AppRoute = {
  path: string;
  element: ReactNode;
  protected?: boolean;
};

const appRoutes: AppRoute[] = [
  { path: "/login", element: <AdminLogin /> },
  { path: "/index", element: <Index />, protected: true },
  { path: "*", element: <NotFound /> },
];

const App = () => {
  return (
    <TooltipProvider>
      <Router>
        <Routes>

          {/* Root - redirect based on auth */}
          <Route 
            path="/" 
            element={
              localStorage.getItem('adminToken') 
                ? <Navigate to="/index" replace /> 
                : <Navigate to="/login" replace />
            } 
          />

          {/* Dynamic routes */}
          {appRoutes.map(({ path, element, protected: isProtected }) => (
            <Route
              key={path}
              path={path}
              element={
                isProtected ? (
                  <ProtectedRoute>{element}</ProtectedRoute>
                ) : (
                  element
                )
              }
            />
          ))}
        </Routes>
      </Router>

      <Toaster />
      <Sonner />
    </TooltipProvider>
  );
};

export default App;
