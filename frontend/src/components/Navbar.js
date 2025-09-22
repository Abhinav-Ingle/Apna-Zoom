import React from "react";
import { Link } from "react-router-dom";
import "./navbar.css";

export default function Navbar(){
  const username = localStorage.getItem("username");
  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="brand">Apna Zoom</Link>
      </div>
      <div className="nav-right">
        {username ? (
          <>
            <span className="nav-user">Hi, {username}</span>
            <button className="btn small" onClick={()=>{ localStorage.removeItem("token"); localStorage.removeItem("username"); window.location.href="/"; }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn small">Login</Link>
            <Link to="/signup" className="btn small primary">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
