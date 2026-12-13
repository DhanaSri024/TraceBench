
import { useEffect, useState } from "react";
import API from "../api";
import { useAuth } from "../context/AuthContext";

function RepairPassports() {
  const { user } = useAuth();

  const [passports, setPassports] = useState([]);
  const [issues, setIssues] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [verifyingId, setVerifyingId] = useState("");
  const [verificationNotes, setVerificationNotes] = useState("");

  const [formData, setFormData] = useState({
    issue: "",
    diagnosis: "",
    repairActions: "",
    partsReplaced: "",
    technicianId: "",
  });

  const isAdmin = user?.role === "admin";
  const isVerifier = isAdmin || user?.role === "lab_staff";
  const userId = user?._id || user?.id;

  // FETCH REPAIR PASSPORTS, ISSUES AND TECHNICIANS
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [repairResponse, issueResponse] = await Promise.all([
        API.get("/repairs"),
        API.get("/issues"),
      ]);

      setPassports(repairResponse.data.passports || []);
      setIssues(issueResponse.data.issues || []);

      if (isAdmin) {
        const technicianResponse = await API.get("/users/technicians");
        setTechnicians(technicianResponse.data.technicians || []);
      } else {
        setTechnicians([]);
      }
    } catch (err) {
      console.error("Repair Passport loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load repair passport data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isAdmin]);

  // FILTER AVAILABLE ISSUES
  const availableIssues = issues.filter((issue) => {
    const active =
      issue.status !== "Resolved" && issue.status !== "Closed";

    if (!active) return false;

    if (isAdmin) return true;

    const assignedId = issue.assignedTo?._id || issue.assignedTo;

    return assignedId?.toString() === userId?.toString();
  });

  const selectedIssue = issues.find(
    (issue) => issue._id === formData.issue
  );

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CREATE REPAIR PASSPORT
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.issue ||
      !formData.diagnosis.trim() ||
      !formData.repairActions.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (isAdmin && !formData.technicianId) {
      setError("Please select a technician.");
      return;
    }

    const selected = issues.find(
      (issue) => issue._id === formData.issue
    );

    const equipmentId =
      selected?.equipment?._id || selected?.equipment;

    if (!equipmentId) {
      setError("Equipment information is missing for this issue.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        issue: formData.issue,
        equipment: equipmentId,
        diagnosis: formData.diagnosis.trim(),
        repairActions: formData.repairActions.trim(),
        partsReplaced: formData.partsReplaced
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean),
      };

      if (isAdmin) {
        payload.technician = formData.technicianId;
      }

      await API.post("/repairs", payload);

      setSuccess("Repair passport created successfully!");

      setFormData({
        issue: "",
        diagnosis: "",
        repairActions: "",
        partsReplaced: "",
        technicianId: "",
      });

      await fetchData();
    } catch (err) {
      console.error("Create repair passport error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to create repair passport."
      );
    } finally {
      setSaving(false);
    }
  };

  // VERIFY REPAIR PASSPORT
  const handleVerify = async (passportId) => {
    if (!verificationNotes.trim()) {
      setError("Please enter verification notes.");
      return;
    }

    try {
      setVerifying(true);
      setError("");
      setSuccess("");

      await API.patch(`/repairs/${passportId}/verify`, {
        verificationNotes: verificationNotes.trim(),
      });

      setSuccess("Repair verified successfully!");

      setVerifyingId("");
      setVerificationNotes("");

      await fetchData();
    } catch (err) {
      console.error("Repair verification error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to verify repair."
      );
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        Loading repair passports...
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Repair Passports</h1>
          <p>
            Record equipment diagnosis, repair activities and maintenance
            history.
          </p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* CREATE REPAIR PASSPORT */}
      <section className="repair-form-section">
        <h2>Create Repair Passport</h2>

        <form onSubmit={handleSubmit} className="repair-form">
          <label>
            Select Issue *
            <select
              name="issue"
              value={formData.issue}
              onChange={handleChange}
              required
            >
              <option value="">Choose an assigned issue</option>

              {availableIssues.map((issue) => (
                <option key={issue._id} value={issue._id}>
                  {issue.title} — {issue.equipment?.name || "Equipment"}
                </option>
              ))}
            </select>
          </label>

          {selectedIssue && (
            <p className="repair-equipment-info">
              Equipment: {selectedIssue.equipment?.name || "Equipment"}
              {" "}
              ({selectedIssue.equipment?.equipmentId || "ID unavailable"})
            </p>
          )}

          {isAdmin && (
            <label>
              Assign Technician *
              <select
                name="technicianId"
                value={formData.technicianId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a technician</option>

                {technicians.map((technician) => (
                  <option key={technician._id} value={technician._id}>
                    {technician.name} ({technician.email})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            Diagnosis *
            <textarea
              name="diagnosis"
              value={formData.diagnosis}
              onChange={handleChange}
              placeholder="Describe the identified equipment problem..."
              rows="3"
              required
            />
          </label>

          <label>
            Repair Actions *
            <textarea
              name="repairActions"
              value={formData.repairActions}
              onChange={handleChange}
              placeholder="Describe the repair work performed..."
              rows="3"
              required
            />
          </label>

          <label>
            Parts Replaced (optional)
            <input
              type="text"
              name="partsReplaced"
              value={formData.partsReplaced}
              onChange={handleChange}
              placeholder="Example: Bearing, Seal, Hydraulic hose"
            />
          </label>

          <button type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create Repair Passport"}
          </button>
        </form>
      </section>

      {/* MAINTENANCE RECORDS */}
      <section className="repair-list-section">
        <h2>Maintenance Records</h2>

        {passports.length === 0 ? (
          <p>No repair passports have been created yet.</p>
        ) : (
          <div className="repair-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>EQUIPMENT</th>
                  <th>ISSUE</th>
                  <th>TECHNICIAN</th>
                  <th>REPAIR STATUS</th>
                  <th>VERIFICATION</th>
                  {isVerifier && <th>ACTION</th>}
                </tr>
              </thead>

              <tbody>
                {passports.map((passport) => (
                  <tr key={passport._id}>
                    <td>{passport.equipment?.name || "Unknown"}</td>

                    <td>{passport.issue?.title || "Unknown"}</td>

                    <td>{passport.technician?.name || "Unknown"}</td>

                    <td>{passport.repairStatus}</td>

                    <td>
                      {passport.verification?.isVerified
                        ? "Verified"
                        : "Pending"}
                    </td>

                    {isVerifier && (
                      <td>
                        {passport.repairStatus === "Completed" ? (
                          "Completed"
                        ) : verifyingId === passport._id ? (
                          <div className="verification-form">
                            <textarea
                              value={verificationNotes}
                              onChange={(e) =>
                                setVerificationNotes(e.target.value)
                              }
                              placeholder="Enter verification notes..."
                              rows="3"
                            />

                            <button
                              type="button"
                              disabled={verifying}
                              onClick={() => handleVerify(passport._id)}
                            >
                              {verifying ? "Verifying..." : "Confirm Verification"}
                            </button>

                            <button
                              type="button"
                              disabled={verifying}
                              onClick={() => {
                                setVerifyingId("");
                                setVerificationNotes("");
                                setError("");
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setVerifyingId(passport._id);
                              setVerificationNotes("");
                              setError("");
                            }}
                          >
                            Verify Repair
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default RepairPassports;

