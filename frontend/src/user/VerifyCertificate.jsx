import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useSearchParams } from "react-router-dom";
import {
  ShieldCheck,
  Copy,
  Printer,
  Download,
  Eye,
  ExternalLink,
} from "lucide-react";
import jsPDF from "jspdf";
import { MainContext } from "../context/MainContext";
import certiTemplate from "../assets/images/CMT Certificate .png";

const VerifyCertificate = () => {
  const { backendurl } = useContext(MainContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [year, setYear] = useState(searchParams.get("year") || "");
  const [enrollmentNumber, setEnrollmentNumber] = useState(
    searchParams.get("enrollmentNumber") || ""
  );
  const [loading, setLoading] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const formatSeminar = (seminar) => {
    if (Array.isArray(seminar)) return seminar.join(", ");
    return seminar || "";
  };

  const runVerification = async (targetYear, targetEnrollment) => {
    const cleanYear = String(targetYear || "").trim();
    const cleanEnrollment = String(targetEnrollment || "").trim();
    if (!cleanYear || !cleanEnrollment) return;

    setLoading(true);
    setCertificate(null);
    setIsDemo(false);
    setErrorMessage("");

    try {
      const res = await axios.get(`${backendurl}/api/certificate/verify`, {
        params: {
          year: cleanYear,
          enrollmentNumber: cleanEnrollment,
        },
      });

      if (res.data.success && res.data.verified) {
        setCertificate(res.data.certificate);
        setSearchParams({
          year: cleanYear,
          enrollmentNumber: cleanEnrollment.toUpperCase(),
        });
        toast.success("Certificate verified!");
      } else {
        setErrorMessage(
          res.data.message || "Certificate could not be verified."
        );
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Could not verify certificate. Please check the year, enrollment number, or server connection.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  // Auto-verify when opened via a shared link (?year=...&enrollmentNumber=...)
  useEffect(() => {
    const paramYear = searchParams.get("year");
    const paramEnrollment = searchParams.get("enrollmentNumber");
    if (paramYear && paramEnrollment) {
      setYear(paramYear);
      setEnrollmentNumber(paramEnrollment);
      runVerification(paramYear, paramEnrollment);
    }
  }, []);

  const handleVerify = (e) => {
    e.preventDefault();
    runVerification(year, enrollmentNumber);
  };

  const handleDemoPreview = () => {
    setErrorMessage("");
    setIsDemo(true);
    const demoYear = Number(year) || new Date().getFullYear();
    const demoEnrollment = (enrollmentNumber || "CMT2025001").trim().toUpperCase();
    setCertificate({
      name: "Demo Student",
      enrollmentNumber: demoEnrollment,
      year: demoYear,
      seminar: ["Full Stack Web Development"],
      city: "Idar",
      status: "accepted",
      certificateUrl: "",
      issuedAt: new Date().toISOString(),
    });
  };

  const handleCopyLink = async () => {
    if (!certificate) return;
    const shareUrl = `${window.location.origin}/verify-certificate?year=${encodeURIComponent(
      certificate.year
    )}&enrollmentNumber=${encodeURIComponent(certificate.enrollmentNumber)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Verification link copied!");
    } catch {
      toast.info(shareUrl);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const downloadCertificate = () => {
    if (!certificate) return;

    const pdf = new jsPDF("l", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    pdf.addImage(certiTemplate, "PNG", 0, 0, pdfWidth, pdfHeight);

    pdf.setFont("Times", "bold");
    pdf.setFontSize(28);
    pdf.setTextColor(169, 0, 0);
    pdf.text(
      (certificate.name || "PARTICIPANT").toUpperCase(),
      pdfWidth / 2,
      pdfHeight / 2,
      { align: "center" }
    );

    pdf.setFontSize(18);
    pdf.setTextColor(0, 0, 0);
    pdf.text(formatSeminar(certificate.seminar), pdfWidth / 2, pdfHeight / 2 + 28, {
      align: "center",
    });

    pdf.setFont("Times", "normal");
    pdf.setFontSize(12);
    pdf.setTextColor(60, 60, 60);
    pdf.text(
      `Enrollment No: ${certificate.enrollmentNumber}  |  Year: ${certificate.year}`,
      pdfWidth / 2,
      pdfHeight / 2 + 42,
      { align: "center" }
    );

    pdf.save(`certificate_${certificate.enrollmentNumber}_${certificate.year}.pdf`);
  };

  return (
    <div className="container py-5 mt-5 min-vh-100">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-3">
                <ShieldCheck
                  size={44}
                  style={{ color: "var(--bgcolor)" }}
                  className="mb-2"
                />
                <h3 className="card-title mb-2 fw-bold">Verify Certificate</h3>
                <p className="text-muted small mb-0">
                  Enter the Year and Student Enrollment Number to directly verify
                  and view the certificate.
                </p>
              </div>

              <form onSubmit={handleVerify} className="mt-4">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Year</label>
                  <input
                    type="number"
                    className="form-control form-control-lg"
                    placeholder="e.g. 2025"
                    min="2000"
                    max="2100"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Enrollment Number
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    placeholder="e.g. CMT2025001"
                    value={enrollmentNumber}
                    onChange={(e) => setEnrollmentNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-lg text-white"
                    style={{ backgroundColor: "var(--bgcolor)" }}
                    disabled={loading}
                  >
                    {loading ? "Verifying..." : "Verify Certificate"}
                  </button>
                  {import.meta.env.DEV && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm d-flex align-items-center justify-content-center gap-2"
                      onClick={handleDemoPreview}
                    >
                      <Eye size={16} /> Preview Demo Certificate (Local Only)
                    </button>
                  )}
                </div>
              </form>

              <div className="text-center mt-3">
                <Link to="/registercerti" className="text-decoration-none small">
                  Need to register for a certificate? Click here
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="row justify-content-center mt-4">
          <div className="col-md-8 col-lg-7">
            <div className="alert alert-warning text-center shadow-sm mb-0">
              {errorMessage}
            </div>
          </div>
        </div>
      )}

      {certificate && (
        <div className="row justify-content-center mt-4">
          <div className="col-lg-9">
            <div className="card shadow-lg border-success rounded-4">
              <div className="card-header bg-success text-white rounded-top-4 py-3 d-flex align-items-center justify-content-center gap-2">
                <ShieldCheck size={22} />
                <h5 className="mb-0 fw-bold">
                  {isDemo
                    ? "Demo Preview — Verified Certificate"
                    : "Verified Certificate"}
                </h5>
              </div>
              <div className="card-body p-4">
                {isDemo && (
                  <div className="alert alert-info py-2 small text-center mb-3">
                    This is a sample preview so you can test the design and PDF
                    download before connecting MongoDB.
                  </div>
                )}

                <div className="row mb-4 text-center text-md-start g-2">
                  <div className="col-md-6">
                    <strong>Student Name:</strong>{" "}
                    <span className="text-uppercase">{certificate.name}</span>
                  </div>
                  <div className="col-md-6">
                    <strong>Enrollment Number:</strong>{" "}
                    {certificate.enrollmentNumber}
                  </div>
                  <div className="col-md-6">
                    <strong>Year:</strong> {certificate.year}
                  </div>
                  <div className="col-md-6">
                    <strong>Course / Seminar:</strong>{" "}
                    {formatSeminar(certificate.seminar)}
                  </div>
                  {certificate.city && (
                    <div className="col-md-6">
                      <strong>City:</strong>{" "}
                      <span className="text-capitalize">{certificate.city}</span>
                    </div>
                  )}
                  {certificate.issuedAt && (
                    <div className="col-md-6">
                      <strong>Issued Date:</strong>{" "}
                      {new Date(certificate.issuedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {certificate.certificateUrl ? (
                  <div className="text-center mb-3">
                    <img
                      src={certificate.certificateUrl}
                      alt={`Certificate for ${certificate.name}`}
                      className="img-fluid rounded border shadow-sm"
                    />
                  </div>
                ) : (
                  <div className="position-relative border rounded overflow-hidden shadow-sm mb-3">
                    <img
                      src={certiTemplate}
                      alt="Certificate Template"
                      className="w-100 d-block"
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "52%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: "80%",
                        textAlign: "center",
                        fontFamily: "'Times New Roman', serif",
                        pointerEvents: "none",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "clamp(1rem, 2.8vw, 2rem)",
                          fontWeight: "bold",
                          color: "#a90000",
                          textTransform: "uppercase",
                        }}
                      >
                        {certificate.name}
                      </div>
                      <div
                        style={{
                          marginTop: "3%",
                          fontSize: "clamp(0.75rem, 1.8vw, 1.25rem)",
                          fontWeight: "bold",
                          color: "#000",
                        }}
                      >
                        {formatSeminar(certificate.seminar)}
                      </div>
                      <div
                        style={{
                          marginTop: "2%",
                          fontSize: "clamp(0.6rem, 1.1vw, 0.9rem)",
                          color: "#333",
                        }}
                      >
                        Enrollment No: {certificate.enrollmentNumber} | Year:{" "}
                        {certificate.year}
                      </div>
                    </div>
                  </div>
                )}

                <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
                  <button
                    className="btn text-white px-4 d-flex align-items-center gap-2"
                    style={{ backgroundColor: "var(--bgcolor)" }}
                    onClick={downloadCertificate}
                  >
                    <Download size={16} /> Download PDF
                  </button>
                  <button
                    className="btn btn-outline-success d-flex align-items-center gap-2"
                    onClick={handleCopyLink}
                  >
                    <Copy size={16} /> Copy Verify Link
                  </button>
                  <button
                    className="btn btn-outline-secondary d-flex align-items-center gap-2"
                    onClick={handlePrint}
                  >
                    <Printer size={16} /> Print
                  </button>
                  {certificate.certificateUrl && (
                    <a
                      href={certificate.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-primary d-flex align-items-center gap-2"
                    >
                      <ExternalLink size={16} /> Open Original File
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifyCertificate;
