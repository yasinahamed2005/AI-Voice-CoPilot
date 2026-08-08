import { Navigate, Outlet } from 'react-router-dom';

function AuthLayout() {
  if (localStorage.getItem('token')) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth-layout">
      <Outlet />
    </div>
  );
}

export default AuthLayout;
