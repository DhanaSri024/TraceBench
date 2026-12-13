
import { useEffect, useState } from "react";
import API from "../api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  equipment: "",
  title: "",
  description: "",
  priority: "Medium",
};

function Issues() {
  const { user } = useAuth();

  const [issues, setIssues] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [issueResponse, equipmentResponse] = await Promise.all([
        API.get("/issues"),
        API.get("/equipment"),
      ]);

      setIssues(issueResponse.data.issues || []);
      setEquipment(equipmentResponse.data.equipment || []);

      if (user?.role === "admin") {
        const userResponse = await API.get("/users/technicians");
        setTechnicians(userResponse.data.technicians || []);
      }

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load maintenance data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.role]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await API.post("/issues", formData);

      setSuccess("Maintenance issue reported successfully!");
      setFormData(initialForm);
      setShowForm(false);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to report maintenance issue."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (issueId, technicianId) => {
    if (!technicianId) return;

    try {
      setError("");
      setSuccess("");

      const response = await API.patch(`/issues/${issueId}/assign`, {
        assignedTo: technicianId,
      });

      setSuccess(response.data.message);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign technician."
      );
    }
  };

  return (
    <section className="content-card">
      <div className="section-header">
        <div>
          <h3>Maintenance Issues</h3>
          <p>Track and manage laboratory equipment problems.</p>
        </div>

        <button
          className="secondary-button"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setSuccess("");
          }}
        >
          {showForm ? "Cancel" : "+ Report Issue"}
        </button>
      </div>

      {success && <p className="success-message">{success}</p>}
      {error && <p className="login-error">{error}</p>}

      {showForm && (
        <form className="equipment-form" onSubmit={handleSubmit}>
          <h3>Report New Maintenance Issue</h3>

          <div className="equipment-form-grid">
            <div>
              <label>Select Equipment *</label>
              <select
                name="equipment"
                value={formData.equipment}
                onChange={handleChange}
                required
              >
                <option value="">Choose equipment</option>
                {equipment.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.equipmentId} - {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Issue Title *</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter issue title"
                minLength="5"
                maxLength="100"
                required
              />
            </div>

            <div>
              <label>Priority *</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-full-width">
            <label>Issue Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the equipment problem..."
              rows="4"
              required
            />
          </div>

          <button type="submit" disabled={saving}>
            {saving ? "Submitting..." : "Submit Issue"}
          </button>
        </form>
      )}

      <div className="equipment-count">
        {issues.length} total issues
      </div>

      {loading ? (
        <p>Loading maintenance issues...</p>
      ) : issues.length === 0 ? (
        <p>No maintenance issues reported yet.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ISSUE</th>
                <th>EQUIPMENT</th>
                <th>REPORTED BY</th>
                <th>PRIORITY</th>
                <th>ASSIGNED TO</th>
                <th>STATUS</th>
                {user?.role === "admin" && <th>ACTION</th>}
                <th>REPORTED DATE</th>
              </tr>
            </thead>

            <tbody>
              {issues.map((issue) => (
                <tr key={issue._id}>
                  <td>
                    <strong>{issue.title}</strong>
                    <small>{issue.description}</small>
                  </td>

                  <td>
                    {issue.equipment?.name || "Unknown Equipment"}
                    <small>
                      {issue.equipment?.equipmentId || "N/A"}
                    </small>
                  </td>

                  <td>{issue.reportedBy?.name || "Unknown"}</td>

                  <td>{issue.priority}</td>

                  <td>
                    {issue.assignedTo?.name || "Not assigned"}
                  </td>

                  <td>
                    <span className="issue-status">{issue.status}</span>
                  </td>

                  {user?.role === "admin" && (
                    <td>
                      {!["Resolved", "Closed"].includes(issue.status) ? (
                        <select
                          value={issue.assignedTo?._id || ""}
                          onChange={(e) =>
                            handleAssign(issue._id, e.target.value)
                          }
                        >
                          <option value="">Assign technician</option>
                          {technicians.map((tech) => (
                            <option key={tech._id} value={tech._id}>
                              {tech.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        "—"
                      )}
                    </td>
                  )}

                  <td>
                    {issue.reportedAt
                      ? new Date(issue.reportedAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Issues;
