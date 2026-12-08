import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import AgentPanel from './pages/AgentPanel';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-zinc-50 text-zinc-950 flex flex-col">
          <NavBar />
          <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route
                path="/book"
                element={
                  <ProtectedRoute>
                    <BookParcelPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-parcels"
                element={
                  <ProtectedRoute>
                    <MyParcelsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/agent"
                element={
                  <ProtectedRoute allowedRoles={['agent']}>
                    <AgentPanel />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
