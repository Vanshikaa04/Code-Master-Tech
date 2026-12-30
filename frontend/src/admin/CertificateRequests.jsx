import React, { useContext, useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Tabs,
  Tab,
  Button,
  Card,
  Form,
  Modal
} from "react-bootstrap";
import { Check, Trash } from "lucide-react";
import axios from "axios";
import { MainContext } from "../context/MainContext";
import { toast } from "react-toastify";

const CertificateRequests = ({token}) => {
  const { backendurl } = useContext(MainContext);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pendingParticipant, setpendingParticipant] = useState([]);
  const [acceptedParticipant, setAcceptedParticipant] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [requestToDelete, setRequestToDelete] = useState({
    id: null,
    name: "",
    type: "",
  });

  const availableYears = Array.from(
    new Set(
      [...pendingParticipant, ...acceptedParticipant]
        .map((p) => p.year)
        .filter(Boolean)
    )
  ).sort((a, b) => b - a);

  const filterList = (list) => {
    const q = searchQuery.trim().toLowerCase();
    return list.filter((p) => {
      const matchesYear =
        yearFilter === "all" || String(p.year || "") === yearFilter;
      const matchesQuery =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.enrollmentNumber || "").toLowerCase().includes(q) ||
        (p.phone || "").toLowerCase().includes(q) ||
        (Array.isArray(p.seminar) ? p.seminar.join(" ") : p.seminar || "")
          .toLowerCase()
          .includes(q);
      return matchesYear && matchesQuery;
    });
  };

  const filteredPending = filterList(pendingParticipant);
  const filteredAccepted = filterList(acceptedParticipant);

  const getparticipants = async () => {
    try {
      const res = await axios.get(
        backendurl + "/api/certificate/allparticipants",
        {
          headers: { token },
        }
      );
      if (res.data.success) {
        const participants = res.data.participants || [];
        setpendingParticipant(participants.filter((s) => s.status === "pending"));
        setAcceptedParticipant(participants.filter((s) => s.status === "accepted"));
      }
    } catch (e) {
      console.error("Error fetching participants:", e);
    }
  };

  const approveRequest = async (id) => {
    try {
      const res = await axios.post(
        backendurl + "/api/certificate/accept",
        { _id: id },
        { headers: { token } }
      );

      if (res.data.success) {
        toast.success("Request Accepted");
        getparticipants();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to approve request");
    }
  };

  const removeRequest = async (id) => {
    try {
      const res = await axios.post(
        backendurl + "/api/certificate/remove",
        { _id: id },
        { headers: { token } }
      );

      if (res.data.success) {
        toast.success("Request Removed");
        getparticipants();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to remove request");
    }
  };

  useEffect(() => {
    if (token) {
      getparticipants();
    }
  }, [backendurl, token]);
  return (
      <>
         <Container fluid className="text-start mt-5 w-75">
           <h3 className="mb-4 text-center">Certificate Management</h3>

           <Row className="g-2 mb-4">
             <Col xs={12} md={8}>
               <Form.Control
                 type="text"
                 placeholder="Search by name, enrollment number, phone, or seminar..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
               />
             </Col>
             <Col xs={12} md={4}>
               <Form.Select
                 value={yearFilter}
                 onChange={(e) => setYearFilter(e.target.value)}
               >
                 <option value="all">All Years</option>
                 {availableYears.map((y) => (
                   <option key={y} value={String(y)}>
                     {y}
                   </option>
                 ))}
               </Form.Select>
             </Col>
           </Row>

           <Tabs defaultActiveKey="pending" className="mb-4" justify>
             <Tab eventKey="pending" title={`Pending (${filteredPending.length})`}>
               {filteredPending && filteredPending.length > 0 ? (
                 filteredPending.map((participant, index) => (
                   <Row key={participant._id || index} className="justify-content-center mb-3">
                     <Card
                       className="shadow-sm w-100"
                       style={{ maxWidth: "100%" }}
                     >
                       <Card.Body>
                         <Row className="align-items-center">
                           <Col xs={12} md={4}>
                             <h5 className="text-danger">
                               {index + 1}. {participant.name}
                             </h5>
                             <div>
                               <strong>Phone:</strong> {participant.phone}
                             </div>
                             {participant.enrollmentNumber && (
                               <div>
                                 <strong>Enrollment:</strong> {participant.enrollmentNumber}
                               </div>
                             )}
                           </Col>
                           <Col xs={12} md={4}>
                             <div>
                               <strong>City:</strong> {participant.city}
                             </div>
                             <div>
                               <strong>Seminar:</strong>{" "}
                               {Array.isArray(participant.seminar)
                                 ? participant.seminar.join(", ")
                                 : participant.seminar}
                             </div>
                             {participant.year && (
                               <div>
                                 <strong>Year:</strong> {participant.year}
                               </div>
                             )}
                           </Col>

                           <Col xs={6} md={2} className="text-start mt-2 mt-md-0">
                             <Button
                               variant="success"
                               className="me-2"
                               onClick={() => approveRequest(participant._id)}
                             >
                               <Check size={18} />
                             </Button>
                             <Button
                               variant="danger"
                               onClick={() => {
                                 setRequestToDelete({
                                   id: participant._id,
                                   name: participant.name,
                                 });
                                 setShowDeleteModal(true);
                               }}
                             >
                               <Trash size={18} />
                             </Button>
                           </Col>
                         </Row>
                       </Card.Body>
                     </Card>
                   </Row>
                 ))
               ) : (
                 <h5 className="text-muted mt-5 text-center">
                   No Requests yet.
                 </h5>
               )}
             </Tab>

             <Tab eventKey="accepted" title={`Verified (${filteredAccepted.length})`}>
               {filteredAccepted && filteredAccepted.length > 0 ? (
                 filteredAccepted.map((participant, index) => (
                   <Row key={participant._id || index} className="justify-content-center mb-3">
                     <Card
                       className="shadow-sm w-100 border-success"
                       style={{ maxWidth: "100%" }}
                     >
                       <Card.Body>
                         <Row className="align-items-center">
                           <Col xs={12} md={5}>
                             <h5 className="text-success">
                               {index + 1}. {participant.name}
                             </h5>
                             <div>
                               <strong>Enrollment:</strong>{" "}
                               {participant.enrollmentNumber || "Not set"}
                             </div>
                           </Col>
                           <Col xs={12} md={5}>
                             <div>
                               <strong>Year:</strong> {participant.year || "Not set"}
                             </div>
                             <div>
                               <strong>Seminar:</strong>{" "}
                               {Array.isArray(participant.seminar)
                                 ? participant.seminar.join(", ")
                                 : participant.seminar}
                             </div>
                           </Col>
                           <Col xs={12} md={2} className="text-start mt-2 mt-md-0">
                             <Button
                               variant="danger"
                               onClick={() => {
                                 setRequestToDelete({
                                   id: participant._id,
                                   name: participant.name,
                                 });
                                 setShowDeleteModal(true);
                               }}
                             >
                               <Trash size={18} />
                             </Button>
                           </Col>
                         </Row>
                       </Card.Body>
                     </Card>
                   </Row>
                 ))
               ) : (
                 <h5 className="text-muted mt-5 text-center">
                   No verified certificates yet.
                 </h5>
               )}
             </Tab>
           </Tabs>
         </Container>
   
        <Modal
     show={showDeleteModal}
     onHide={() => setShowDeleteModal(false)}
     centered
   >
     <Modal.Header closeButton>
       <Modal.Title>Confirm Deletion</Modal.Title>
     </Modal.Header>
     <Modal.Body>
       Are you sure you want to delete{" "}
       <strong>{requestToDelete?.name}</strong>?
     </Modal.Body>
     <Modal.Footer>
       <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
         Cancel
       </Button>
       <Button
         variant="danger"
         onClick={() => {
           removeRequest(requestToDelete.id);
           setShowDeleteModal(false);
           setRequestToDelete({ id: null, name: "" });
         }}
       >
         Delete
       </Button>
     </Modal.Footer>
   </Modal>
   
       </>
  )
}

export default CertificateRequests
