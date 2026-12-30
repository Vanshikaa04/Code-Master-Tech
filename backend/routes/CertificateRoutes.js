import express from "express"
import adminAuth from "../middleware/AdminAuth.js"
import {allparticipants, addParticipant, updateStatus, remove, verifyCertificate} from "../controllers/CertificateController.js"

const certirouter = express.Router()

certirouter.post("/register", addParticipant);
certirouter.get("/verify", verifyCertificate);
certirouter.post("/verify", verifyCertificate);
certirouter.get("/allparticipants", adminAuth, allparticipants);
certirouter.post("/accept", adminAuth, updateStatus);
certirouter.post("/remove", adminAuth, remove);
// certirouter.post("/generate-certificate", generateCerti);

export default certirouter
