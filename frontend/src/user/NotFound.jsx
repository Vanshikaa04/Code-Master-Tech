import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="container d-flex flex-column justify-content-center align-items-center text-center min-vh-100 py-5">
      <h1 className="display-1 fw-bold" style={{ color: "var(--bgcolor)" }}>
        404
      </h1>
      <h3 className="mb-3">Page Not Found</h3>
      <p className="text-muted mb-4" style={{ maxWidth: "460px" }}>
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        <Link
          to="/"
          className="btn text-white px-4"
          style={{ backgroundColor: "var(--bgcolor)" }}
        >
          Go to Home
        </Link>
        <Link to="/verify-certificate" className="btn btn-outline-secondary px-4">
          Verify Certificate
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
