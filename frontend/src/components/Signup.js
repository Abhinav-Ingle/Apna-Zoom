import React, {useState} from "react";
import { API_URL } from "../environment";
import "./auth.css";

export default function Signup(){ 
  const [name,setName]=useState("");
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [loading,setLoading]=useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ name, username, password })
      });
      const data = await res.json();
      alert(data.message || "Signup successful");
      setName(""); setUsername(""); setPassword("");
    } catch (err) {
      console.error(err);
      alert("Signup failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card auth-card">
      <h2>Create your account</h2>
      <form onSubmit={handleSignup} className="auth-form">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" required />
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Username" required />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" required />
        <button type="submit" className="btn" disabled={loading}>{loading? "Creating...":"Sign up"}</button>
      </form>
    </div>
  );
}
