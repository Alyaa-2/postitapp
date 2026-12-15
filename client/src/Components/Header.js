import { Nav, NavItem, NavLink } from "reactstrap";
import { Link, NavLink as RouterNavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../Features/UserSlice";
import Logo from "./Logo";

// [path, label, exact match?]
const links = [
  ["/", "Home", true],
  ["/lost", "Lost"],
  ["/found", "Found"],
  ["/my-items", "My Items"],
  ["/developers", "Developers"],
];

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async (e) => {
    e.preventDefault();
    await dispatch(logout());
    navigate("/login"); //redirect to login page route.
  };

  return (
    <header className="lf-topbar">
      <div className="lf-topbar-inner">
        <Link to="/" className="lf-brand">
          <Logo /> Campus Lost &amp; Found
        </Link>
        <Nav className="lf-nav">
          {links.map(([to, label, end]) => (
            <NavItem key={to}>
              <NavLink tag={RouterNavLink} to={to} end={end}>
                {label}
              </NavLink>
            </NavItem>
          ))}
          <NavItem>
            <NavLink href="#" onClick={handleLogout}>
              Logout
            </NavLink>
          </NavItem>
        </Nav>
      </div>
    </header>
  );
};

export default Header;
