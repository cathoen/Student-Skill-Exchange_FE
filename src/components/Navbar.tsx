import { NavLink } from "react-router-dom";
import Logo from "../assets/logo1.png";

function Navbar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-white hover:text-gray-300 ${isActive ? "underline underline-offset-8" : ""}`;

  return (
    <nav className="bg-cyan-800 p-4 fixed top-0 left-0 right-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center py-1">
          <img src={Logo} alt="Logo" className="h-7" />
        </div>
        <ul className="flex space-x-8 mb-1">
          <li><NavLink to="/home" className={linkClass}>Home</NavLink></li>
          <li><NavLink to="/community" className={linkClass}>Community</NavLink></li>
          <li><NavLink to="/request" className={linkClass}>Request</NavLink></li>
          <li><NavLink to="/event" className={linkClass}>Event</NavLink></li>
          <li><NavLink to="/profile" className={linkClass}>Profile</NavLink></li>
          <li><NavLink to="/logout" className={linkClass}>Logout</NavLink></li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;