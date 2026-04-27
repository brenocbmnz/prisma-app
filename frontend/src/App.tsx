import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { HomePage } from './pages/HomePage';
import { LocaisPage } from './pages/LocaisPage';
import { MapPage } from './pages/MapPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthLandingPage } from './pages/AuthLandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import './App.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<AuthLandingPage />} />
      <Route path="/entrar" element={<LoginPage />} />
      <Route path="/criar-conta" element={<SignupPage />} />

      <Route path="/app" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="locais" element={<LocaisPage />} />
        <Route path="mapa" element={<MapPage />} />
        <Route path="usuario" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
