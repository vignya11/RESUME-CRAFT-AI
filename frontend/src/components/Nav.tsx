import { LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function Nav() {
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem("rc_token");
    navigate("/login");
  };
  return (
    <header className="no-print bg-navy-900 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/dashboard" className="font-bold">ResumeCraft AI</Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link to="/dashboard" className="hover:underline">My resumes</Link>
          <Link to="/resumes/new" className="hover:underline">New resume</Link>
          <button onClick={logout} className="flex items-center gap-1 hover:underline">
            <LogOut size={15} /> Log out
          </button>
        </nav>
      </div>
    </header>
  );
}
