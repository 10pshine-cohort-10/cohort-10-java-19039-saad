import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthProvider';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4500,
          style: {
            background: '#212222',
            color: '#f9f3e4',
            borderRadius: '14px',
            fontSize: '14px',
            padding: '12px 16px',
            boxShadow: '10px 10px 24px rgba(33, 34, 34, 0.18), -8px -8px 18px rgba(255,255,255,0.12)',
          },
        }}
      />
    </AuthProvider>
  );
}
