import React, { useState } from "react";
import "../App.css";
import { API_URL } from "../environment";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [code, setCode] = useState("");

  const navigate = useNavigate();

  // Create a meeting (calls backend, then navigates to the room)
  const createMeeting = async () => {
    try {
      setCreating(true);
      const response = await fetch(`${API_URL}/meetings/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // include auth token if you use one (optional)
          Authorization: localStorage.getItem("token")
            ? `Bearer ${localStorage.getItem("token")}`
            : undefined,
        },
        body: JSON.stringify({
          host: localStorage.getItem("username") || "anonymous",
          topic: "New Meeting",
        }),
      });

      const data = await response.json();

      if (response.ok && data && data.code) {
        // navigate to room (use /room/:code for the WebRTC room page)
        navigate(`/room/${data.code}`);
      } else {
        alert(data?.message || "Failed to create meeting");
      }
    } catch (err) {
      console.error("Error creating meeting:", err);
      alert("Error creating meeting. See console for details.");
    } finally {
      setCreating(false);
    }
  };

  // Join by entering code in the input and clicking Join
  const joinMeeting = () => {
    const meetingCode = (code || "").trim().toUpperCase();
    if (!meetingCode) return alert("Enter a meeting code to join");
    navigate(`/room/${meetingCode}`);
  };

  return (
    <div className="landingPageContainer" style={{ minHeight: "70vh" }}>
      <div className="hero" style={{ paddingTop: 40 }}>
        <div className="hero-left">
          <h1 className="hero-title">Your meeting hub</h1>
          <p className="hero-sub">
            Create a new meeting or join an existing one with a code.
          </p>

          <div className="cta-row" style={{ marginBottom: 12 }}>
            <button
              className="cta primary"
              onClick={createMeeting}
              disabled={creating}
            >
              {creating ? "Creating..." : "Create meeting"}
            </button>
          </div>

          <div style={{ marginTop: 18, display: "flex", gap: 8, alignItems: "center" }}>
            <input
              placeholder="Enter code (e.g. ABC123)"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #e2e8f0",
                minWidth: 220,
              }}
            />
            <button
              className="cta ghost"
              onClick={joinMeeting}
              disabled={joining}
              style={{ marginLeft: 8 }}
            >
              {joining ? "Joining..." : "Join meeting"}
            </button>
          </div>
        </div>

        <div className="hero-right">
          <img src="/mobile.png" alt="meeting preview" />
        </div>
      </div>
    </div>
  );
}
