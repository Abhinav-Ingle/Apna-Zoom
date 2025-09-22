import mongoose from "mongoose";
const meetingSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  host: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Meeting = mongoose.model("Meeting", meetingSchema);
export default Meeting;
