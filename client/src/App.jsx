import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ProtectedRoute } from "./routes/ProtectedRoute.jsx";
import { AppLayout } from "./components/layout/AppLayout.jsx";
import { Login } from "./pages/Login.jsx";
import { Register } from "./pages/Register.jsx";
import { Board } from "./pages/Board.jsx";
import { CreateErrand } from "./pages/CreateErrand.jsx";
import { EditErrand } from "./pages/EditErrand.jsx";
import { ErrandDetail } from "./pages/ErrandDetail.jsx";
import { MyActivity } from "./pages/MyActivity.jsx";
import { Profile } from "./pages/Profile.jsx";
import { Admin } from "./pages/Admin.jsx";
import { NotFound } from "./pages/NotFound.jsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 10000,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/board" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/board" element={<Board />} />
                <Route path="/errands/new" element={<CreateErrand />} />
                <Route path="/errands/:id" element={<ErrandDetail />} />
                <Route path="/errands/:id/edit" element={<EditErrand />} />
                <Route path="/activity" element={<MyActivity />} />
                <Route path="/profile/:id" element={<Profile />} />
                <Route element={<ProtectedRoute requireAdmin />}>
                  <Route path="/admin" element={<Admin />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
