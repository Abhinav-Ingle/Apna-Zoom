
import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import { FaVideo, FaVideoSlash, FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import "./room.css";

// CHANGE IP to match your backend's LAN address
const socket = io("http://10.189.126.169:8000", { transports: ["websocket"] });

export default function Room() {
  const { code } = useParams();
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const pendingCandidates = useRef([]);

  const [username] = useState(localStorage.getItem("username") || "Guest");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [isOfferer, setIsOfferer] = useState(false);

  useEffect(() => {
    // Create PeerConnection
    pcRef.current = new RTCPeerConnection();

    pcRef.current.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("webrtc:ice-candidate", {
          to: "all",
          candidate: event.candidate,
        });
      }
    };

    pcRef.current.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    // Get local media
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Camera/mic not supported. Use HTTPS or supported browser.");
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        stream.getTracks().forEach((track) => {
          pcRef.current.addTrack(track, stream);
        });

        // Join room
        socket.emit("room:join", { roomCode: code, username });
      })
      .catch((err) => {
        console.error("Media error:", err);
        alert("Could not access camera/mic: " + err.message);
      });

    // --- Socket events ---
    socket.on("room:users", ({ users }) => {
      // If I'm first, I don't create offer yet (wait for user-joined)
      // If someone else is already in room, I'm answerer
      setIsOfferer(false);
    });

    socket.on("room:user-joined", async ({ id }) => {
      // I am the offerer if I was already in the room before this user
      setIsOfferer(true);
      const offer = await pcRef.current.createOffer();
      await pcRef.current.setLocalDescription(offer);
      socket.emit("webrtc:offer", {
        to: id,
        description: pcRef.current.localDescription,
      });
    });

    socket.on("webrtc:offer", async ({ from, description }) => {
      if (pcRef.current.signalingState !== "stable") {
        console.warn("Ignoring offer because state is", pcRef.current.signalingState);
        return;
      }
      await pcRef.current.setRemoteDescription(description);
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      socket.emit("webrtc:answer", {
        to: from,
        description: pcRef.current.localDescription,
      });
      pendingCandidates.current.forEach((c) => pcRef.current.addIceCandidate(c));
      pendingCandidates.current = [];
    });

    socket.on("webrtc:answer", async ({ description }) => {
      if (pcRef.current.signalingState === "have-local-offer") {
        await pcRef.current.setRemoteDescription(description);
        pendingCandidates.current.forEach((c) => pcRef.current.addIceCandidate(c));
        pendingCandidates.current = [];
      } else {
        console.warn("Skipping answer, state is", pcRef.current.signalingState);
      }
    });

    socket.on("webrtc:ice-candidate", ({ candidate }) => {
      if (pcRef.current.remoteDescription) {
        pcRef.current.addIceCandidate(candidate).catch(console.error);
      } else {
        pendingCandidates.current.push(candidate);
      }
    });

    socket.on("chat:message", ({ from, message }) => {
      setChatMessages((prev) => [...prev, { from, message }]);
    });

    return () => {
      socket.emit("room:leave");
      socket.off();
      pcRef.current && pcRef.current.close();
    };
  }, [code, username]);

  const toggleCamera = () => {
    const videoTrack = localStreamRef.current
      ?.getTracks()
      .find((t) => t.kind === "video");
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCameraOn(videoTrack.enabled);
    }
  };

  const toggleMic = () => {
    const audioTrack = localStreamRef.current
      ?.getTracks()
      .find((t) => t.kind === "audio");
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMicOn(audioTrack.enabled);
    }
  };

  const sendChat = () => {
    if (chatInput.trim()) {
      socket.emit("chat:message", { roomCode: code, from: username, message: chatInput });
      setChatMessages((prev) => [...prev, { from: username, message: chatInput }]);
      setChatInput("");
    }
  };

  return (
    <div className="room-container">
      <header className="room-header">
        <h2>Meeting Room: {code}</h2>
        <p>Welcome, {username}</p>
      </header>

      <div className="room-content">
        {/* Left: Video Section */}
        <div className="video-section">
          <div className="videos">
            <div className="video-box">
              <video ref={localVideoRef} autoPlay muted playsInline />
              <span>You</span>
            </div>
            <div className="video-box">
              <video ref={remoteVideoRef} autoPlay playsInline />
              <span>Other User</span>
            </div>
          </div>

          <div className="controls">
            <button onClick={toggleCamera}>
              {cameraOn ? <FaVideo size={20} /> : <FaVideoSlash size={20} />}
            </button>
            <button onClick={toggleMic}>
              {micOn ? <FaMicrophone size={20} /> : <FaMicrophoneSlash size={20} />}
            </button>
          </div>

          <footer>
            <button
              onClick={() => {
                socket.emit("room:leave");
                window.location.href = "/";
              }}
              className="leave-btn"
            >
              Leave Meeting
            </button>
          </footer>
        </div>

        {/* Right: Chat Section */}
        <div className="chat-section">
          <div className="chat-messages">
            {chatMessages.map((msg, idx) => (
              <p key={idx}>
                <strong>{msg.from}: </strong>
                {msg.message}
              </p>
            ))}
          </div>
          <div className="chat-input">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendChat()}
              placeholder="Type a message..."
            />
            <button onClick={sendChat}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}


