
import { useEffect, useState } from "react";
import API from "../api";

const emptyForm = {
  equipmentId: "",
  name: "",
  category: "",
  manufacturer: "",
  modelNumber: "",
  location: "",
  purchaseDate: "",
  description: "",
  status: "Operational",
};

function Equipment() {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState(emptyForm);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const response = await API.get("/equipment");
      setEquipment(response.data.equipment || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load equipment."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (item) => {
    setFormData({
      equipmentId: item.equipmentId || "",
      name: item.name || "",
      category: item.category || "",
      manufacturer: item.manufacturer || "",
      modelNumber: item.modelNumber || "",
      location: item.location || "",
      purchaseDate: item.purchaseDate
        ? new Date(item.purchaseDate).toISOString().split("T")[0]
        : "",
      description: item.description || "",
      status: item.status || "Operational",
    });

    setEditingId(item._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await API.put(`/equipment/${editingId}`, formData);
        setSuccess("Equipment updated successfully!");
      } else {
        await API.post("/equipment", formData);
        setSuccess("Equipment registered successfully!");
      }

      resetForm();
      await fetchEquipment();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save equipment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(`/equipment/${id}`);

      setSuccess("Equipment deleted successfully!");
      await fetchEquipment();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete equipment."
      );
    }
  };

  return (
    <section className="content-card">

      <div className="section-header">
        <div>
          <h3>Equipment Inventory</h3>
          <p>Manage and monitor laboratory equipment.</p>
        </div>

        <button
          className="secondary-button"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setFormData(emptyForm);
              setEditingId(null);
              setShowForm(true);
              setError("");
              setSuccess("");
            }
          }}
        >
          {showForm ? "Cancel" : "+ Add Equipment"}
        </button>
      </div>

      {success && (
        <p className="success-message">{success}</p>
      )}

      {error && (
        <p className="login-error">{error}</p>
      )}

      {showForm && (
        <form className="equipment-form" onSubmit={handleSubmit}>

          <h3>
            {editingId ? "Edit Equipment" : "Register New Equipment"}
          </h3>

          <div className="equipment-form-grid">

            <div>
              <label>Equipment ID *</label>
              <input
                name="equipmentId"
                value={formData.equipmentId}
                onChange={handleChange}
                placeholder="LAB-EQ-003"
                required
                disabled={Boolean(editingId)}
              />
            </div>

            <div>
              <label>Equipment Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter equipment name"
                required
              />
            </div>

            <div>
              <label>Category *</label>
              <input
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Equipment category"
                required
              />
            </div>

            <div>
              <label>Manufacturer</label>
              <input
                name="manufacturer"
                value={formData.manufacturer}
                onChange={handleChange}
                placeholder="Manufacturer name"
              />
            </div>

            <div>
              <label>Model Number</label>
              <input
                name="modelNumber"
                value={formData.modelNumber}
                onChange={handleChange}
                placeholder="Model number"
              />
            </div>

            <div>
              <label>Location *</label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Laboratory location"
                required
              />
            </div>

            <div>
              <label>Purchase Date</label>
              <input
                type="date"
                name="purchaseDate"
                value={formData.purchaseDate}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Operational">Operational</option>
                <option value="Under Maintenance">Under Maintenance</option>
                <option value="Out of Service">Out of Service</option>
              </select>
            </div>

          </div>

          <div className="form-full-width">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the equipment..."
              rows="3"
            />
          </div>

          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
              ? "Update Equipment"
              : "Register Equipment"}
          </button>

        </form>
      )}

      <div className="equipment-count">
        {equipment.length} registered items
      </div>

      {loading ? (
        <p>Loading equipment...</p>
      ) : equipment.length === 0 ? (
        <p>No equipment registered yet.</p>
      ) : (
        <div className="table-wrapper">

          <table>
            <thead>
              <tr>
                <th>EQUIPMENT ID</th>
                <th>NAME</th>
                <th>CATEGORY</th>
                <th>LOCATION</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {equipment.map((item) => (
                <tr key={item._id}>
                  <td><strong>{item.equipmentId}</strong></td>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.location}</td>
                  <td>{item.status}</td>

                  <td>
                    <button
                      className="equipment-edit-button"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="equipment-delete-button"
                      onClick={() =>
                        handleDelete(item._id, item.name)
                      }
                    >
                      Delete
                    </button>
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

export default Equipment;
