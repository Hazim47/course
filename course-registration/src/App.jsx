import { lazy, Suspense, useEffect, useState } from 'react';
import HomePage from './pages/HomePage.jsx';

// The admin dashboard is loaded only when someone visits /admin.
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

// Minimal router: two routes only, so no router library is needed.
function currentRoute() {
  return window.location.pathname.replace(/\/+$/, '') === '/admin' ? 'admin' : 'home';
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const onPop = () => setRoute(currentRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (route !== 'admin') return <HomePage />;
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-slate-400">جاري التحميل...</div>}>
      <AdminPage />
    </Suspense>
  );
}
