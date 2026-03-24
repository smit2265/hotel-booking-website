import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminProvider } from './context/AdminContext';
import AppRoutes from './routes/AppRoutes';
import GlobalKeyboard from './components/GlobalKeyboard';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminProvider>
          <GlobalKeyboard />
          <AppRoutes />
        </AdminProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

