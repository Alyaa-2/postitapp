import { useNavigate } from "react-router-dom";

// Floating "+" button. On the Lost / Found pages it preselects that status in the form.
const Fab = ({ status }) => {
  const navigate = useNavigate();
  return (
    <button
      className="lf-fab"
      aria-label="Add new item"
      onClick={() => navigate(status ? `/add?status=${status}` : "/add")}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
  );
};

export default Fab;
