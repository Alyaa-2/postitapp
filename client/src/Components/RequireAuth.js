import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "./Header";

// Pages inside this route need a logged-in user, otherwise go to /login.
const RequireAuth = () => {
  const email = useSelector((state) => state.users.user?.email);

  if (!email) return <Navigate to="/login" replace />;

  return (
    <>
      <Header />
      <main className="lf-container">
        <Outlet />
      </main>
    </>
  );
};

export default RequireAuth;
