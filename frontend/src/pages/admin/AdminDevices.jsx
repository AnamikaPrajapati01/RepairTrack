import { useEffect, useMemo, useState } from "react";
import {
  API_URL,
  authHeaders,
  formatDate,
  jsonHeaders,
} from "../../utils/staffHelpers";

function AdminDevices() {
  const [devices, setDevices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    customer: "",
    brand: "",
    model: "",
    serialNumber: "",
    specifications: "",
    physicalCondition: "",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    const [devicesRes, customersRes, repairsRes] = await Promise.all([
      fetch(`${API_URL}/devices`, { headers: authHeaders() }),
      fetch(`${API_URL}/customers`, { headers: authHeaders() }),
      fetch(`${API_URL}/repairs`, { headers: authHeaders() }),
    ]);

    const devicesData = await devicesRes.json();
    const customersData = await customersRes.json();
    const repairsData = await repairsRes.json();

    if (!devicesRes.ok) {
      throw new Error(devicesData.message || "Failed to load devices.");
    }
    if (!customersRes.ok) {
      throw new Error(customersData.message || "Failed to load customers.");
    }
    if (!repairsRes.ok) {
      throw new Error(repairsData.message || "Failed to load repairs.");
    }

    setDevices(devicesData.devices || []);
    setCustomers(customersData.customers || []);
    setRepairs(repairsData.repairs || []);
  };

  useEffect(() => {
    const init = async () => {
      try {
        await loadData();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const repairsByDevice = useMemo(() => {
    const map = {};
    repairs.forEach((repair) => {
      const deviceId = repair.device?._id || repair.device;
      if (!deviceId) return;
      if (!map[deviceId]) map[deviceId] = [];
      map[deviceId].push(repair);
    });
    return map;
  }, [repairs]);

  const filteredDevices = devices.filter((device) => {
    const value = search.trim().toLowerCase();
    if (!value) return true;

    return [
      device.brand,
      device.model,
      device.serialNumber,
      device.customer?.name,
      device.customer?.phone,
    ].some((item) => String(item || "").toLowerCase().includes(value));
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/devices`, {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create device.");
      }

      setSuccess("Device registered successfully.");
      setForm({
        customer: "",
        brand: "",
        model: "",
        serialNumber: "",
        specifications: "",
        physicalCondition: "",
      });
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <p className="staff-eyebrow">Device Management</p>
          <h1>Devices</h1>
          <p>Register laptops and review linked repair records.</p>
        </div>
        <button
          type="button"
          className="staff-btn"
          onClick={() => setShowForm((current) => !current)}
        >
          {showForm ? "Close Form" : "Add Device"}
        </button>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}
      {success ? <div className="staff-alert success">{success}</div> : null}

      {showForm ? (
        <form
          className="staff-panel"
          style={{ padding: 20, marginBottom: 20 }}
          onSubmit={handleSubmit}
        >
          <div className="staff-form-grid">
            <div className="staff-field full">
              <label>Customer</label>
              <select
                className="staff-select"
                value={form.customer}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    customer: event.target.value,
                  }))
                }
                required
              >
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer._id} value={customer._id}>
                    {customer.name} · {customer.phone}
                  </option>
                ))}
              </select>
            </div>
            <div className="staff-field">
              <label>Brand</label>
              <input
                className="staff-input"
                value={form.brand}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    brand: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="staff-field">
              <label>Model</label>
              <input
                className="staff-input"
                value={form.model}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    model: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="staff-field">
              <label>Serial Number</label>
              <input
                className="staff-input"
                value={form.serialNumber}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    serialNumber: event.target.value,
                  }))
                }
              />
            </div>
            <div className="staff-field">
              <label>Physical Condition</label>
              <input
                className="staff-input"
                value={form.physicalCondition}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    physicalCondition: event.target.value,
                  }))
                }
              />
            </div>
            <div className="staff-field full">
              <label>Specifications</label>
              <textarea
                className="staff-textarea"
                value={form.specifications}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    specifications: event.target.value,
                  }))
                }
              />
            </div>
          </div>
          <div style={{ marginTop: 18 }}>
            <button type="submit" className="staff-btn" disabled={submitting}>
              {submitting ? "Saving..." : "Save Device"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="staff-toolbar">
        <input
          className="staff-search"
          type="search"
          placeholder="Search brand, model, serial, customer"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="staff-panel">
        {loading ? (
          <div className="staff-empty">Loading devices...</div>
        ) : filteredDevices.length === 0 ? (
          <div className="staff-empty">No devices found.</div>
        ) : (
          <div className="staff-table-wrap">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Device</th>
                  <th>Customer</th>
                  <th>Serial</th>
                  <th>Registered</th>
                  <th>Linked Repairs</th>
                </tr>
              </thead>
              <tbody>
                {filteredDevices.map((device) => {
                  const linked = repairsByDevice[device._id] || [];
                  return (
                    <tr key={device._id}>
                      <td>
                        <strong>
                          {device.brand} {device.model}
                        </strong>
                        {device.physicalCondition ? (
                          <div className="staff-muted">
                            {device.physicalCondition}
                          </div>
                        ) : null}
                      </td>
                      <td>
                        {device.customer?.name || "N/A"}
                        <div className="staff-muted">
                          {device.customer?.phone || ""}
                        </div>
                      </td>
                      <td>{device.serialNumber || "—"}</td>
                      <td>{formatDate(device.createdAt)}</td>
                      <td>
                        {linked.length === 0 ? (
                          "None"
                        ) : (
                          <div>
                            {linked.map((repair) => (
                              <div key={repair._id}>
                                {repair.repairId} · {repair.repairStatus}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminDevices;
