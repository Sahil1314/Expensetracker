import { AuthProvider } from './contexts/AuthContext';
import { AppRouter } from './router';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <AppRouter />
      <Toaster
        position="bottom-right"
        toastOptions={{
          className: '',
          style: {
            margin: '10px',
            background: '#333',
            color: '#fff',
            zIndex: 1000,
          },
          success: {
            duration: 3000,
          },
          error: {
            duration: 5000,
          },
        }}
      />
    </AuthProvider>
  );
}

export default App;
