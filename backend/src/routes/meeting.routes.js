import express from "express";
import Meeting from "../models/meeting.model.js";
const router = express.Router();
router.post("/create", async (req, res) => {
  try {
    const { host } = req.body;
    if (!host) return res.status(400).json({ success:false, message:"host (username) is required" });
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const meeting = await Meeting.create({ code, host });
    res.json({ success: true, code, meetingId: meeting._id });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});
router.post("/join", async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ success:false, message:"code is required" });
    const meeting = await Meeting.findOne({ code: code.toUpperCase() });
    if (!meeting) return res.status(404).json({ success:false, message:"Meeting not found" });
    res.json({ success:true, meeting });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});
export default router;
