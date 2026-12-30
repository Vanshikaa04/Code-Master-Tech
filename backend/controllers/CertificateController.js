import certiModel from "../models/CertificateModel.js";

const updateStatus = async (req, res) => {
  try {
    const { _id } = req.body;

    if (!_id) {
      return res.status(400).json({ success: false, message: "Participant ID is required" });
    }

    const participant = await certiModel.findByIdAndUpdate(
      _id,
      { status: "accepted" },
      { new: true } 
    );

    if (!participant) {
      return res.status(404).json({ success: false, message: "Participant not found" });
    }

    return res.json({ success: true, message: "Status Updated", participant });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};


const addParticipant = async (req, res) => {
  try {
    let { phone, name, city, seminar, year, enrollmentNumber, certificateUrl } = req.body;

    // Normalize name, city, and enrollment number before saving/searching
    const normalizedName = name.trim().toLowerCase();
    const normalizedCity = city.trim().toLowerCase();
    const normalizedEnrollment = enrollmentNumber
      ? String(enrollmentNumber).trim().toUpperCase()
      : undefined;
    const parsedYear = year !== undefined && year !== "" ? Number(year) : undefined;

    // Check if participant already exists (case-insensitive for name & city)
    const exists = await certiModel.findOne({
      phone,
      seminar,
      name: normalizedName,
      city: normalizedCity,
    });

    if (exists) {
      if (exists.status === "pending") {
        return res.json({
          success: true,
          message: `${exists.name} has been registered! Kindly WAIT FOR APPROVAL`,
          participant: {
            name: exists.name,
            seminar: exists.seminar,
            status: exists.status,
            year: exists.year,
            enrollmentNumber: exists.enrollmentNumber,
            certificateUrl: exists.certificateUrl,
          },
        });
      }

      if (exists.status === "accepted") {
        return res.json({
          success: true,
          message: "Approved! Redirecting to certificate",
          participant: {
            name: exists.name,
            seminar: exists.seminar,
            status: exists.status,
            year: exists.year,
            enrollmentNumber: exists.enrollmentNumber,
            certificateUrl: exists.certificateUrl,
          },
        });
      }
    }

    // If new participant
    const newParticipant = new certiModel({
      name: normalizedName,  // save lowercase
      phone,
      city: normalizedCity,  // save lowercase
      seminar,
      status: "pending",
      ...(parsedYear && !Number.isNaN(parsedYear) ? { year: parsedYear } : {}),
      ...(normalizedEnrollment ? { enrollmentNumber: normalizedEnrollment } : {}),
      ...(certificateUrl ? { certificateUrl: String(certificateUrl).trim() } : {}),
    });

    const participant = await newParticipant.save();

    return res.json({
      success: true,
      message: `${participant.name} has been registered! Kindly WAIT FOR APPROVAL`,
      participant: {
        name: participant.name,
        phone: participant.phone,
        city: participant.city,
        seminar: participant.seminar,
        status: participant.status,
        year: participant.year,
        enrollmentNumber: participant.enrollmentNumber,
        certificateUrl: participant.certificateUrl,
      },
    });
  } catch (error) {
    console.log(error);
    return res.json({ success: false, message: error.message });
  }
};

// Public certificate verification by year and student enrollment number
const verifyCertificate = async (req, res) => {
  try {
    const rawYear = req.method === "GET" ? req.query.year : req.body.year;
    const rawEnrollment =
      req.method === "GET"
        ? req.query.enrollmentNumber
        : req.body.enrollmentNumber;

    const year = Number(rawYear);
    const enrollmentNumber = rawEnrollment
      ? String(rawEnrollment).trim().toUpperCase()
      : "";

    if (!rawYear || Number.isNaN(year) || !enrollmentNumber) {
      return res.status(400).json({
        success: false,
        message: "Valid year and enrollment number are required",
      });
    }

    const certificate = await certiModel.findOne({
      year,
      enrollmentNumber,
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: "No certificate found for this year and enrollment number",
      });
    }

    if (certificate.status !== "accepted") {
      return res.json({
        success: false,
        verified: false,
        status: certificate.status,
        message: "Certificate found, but it is still pending approval",
      });
    }

    return res.json({
      success: true,
      verified: true,
      message: "Certificate verified successfully",
      certificate: {
        _id: certificate._id,
        name: certificate.name,
        year: certificate.year,
        enrollmentNumber: certificate.enrollmentNumber,
        seminar: certificate.seminar,
        city: certificate.city,
        status: certificate.status,
        certificateUrl: certificate.certificateUrl || "",
        issuedAt: certificate.createdAt,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};



const  allparticipants= async (req,res) => {
    try {
      const participants = await certiModel.find();
        return res.json({ success: true, participants });
      } catch (error) {
        console.log(error);
        return res.json({ success: false, message: error.message });
      }
}

const remove= async (req, res) => {
  
    try {
        await certiModel.findByIdAndDelete(req.body._id)
    return res.json({ success: true, message: "Participant removed" });
        
        
    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: error.message });
    }
};

export {allparticipants, addParticipant, updateStatus, remove, verifyCertificate}