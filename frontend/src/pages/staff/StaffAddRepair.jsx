import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  API_URL,
  authHeaders,
  jsonHeaders,
} from "../../utils/staffHelpers";

const emptyCustomer = { name: "", email: "", phone: "" };
const emptyDevice = {
  brand: "",
  model: "",
  serialNumber: "",
  specifications: "",
  physicalCondition: "",
};

function StaffAddRepair({ mode = "admin" }) {
  const navigate = useNavigate();
  const { user } = useOutletContext();
  const isTechnician = mode === "technician";

  const [customers, setCustomers] = useState([]);
  const [devices, setDevices] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [customerMode, setCustomerMode] = useState("existing");
  const [deviceMode, setDeviceMode] = useState("existing");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [selectedTechnicianId, setSelectedTechnicianId] = useState("");
  const [newCustomer, setNewCustomer] = useState(emptyCustomer);
  const [newDevice, setNewDevice] = useState(emptyDevice);
  const [problemDescription, setProblemDescription] = useState("");
  const [repairCost, setRepairCost] = useState("");
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [actualDuration, setActualDuration] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadBaseData = async () => {
    const requests = [
      fetch(`${API_URL}/customers`, { headers: authHeaders() }),
    ];

    if (!isTechnician) {
      requests.push(
        fetch(`${API_URL}/users/technicians`, { headers: authHeaders() })
      );
    }

    const responses = await Promise.all(requests);
    const customersData = await responses[0].json();

    if (!responses[0].ok) {
      throw new Error(customersData.message || "Failed to load customers.");
    }

    setCustomers(customersData.customers || []);

    if (!isTechnician) {
      const techniciansData = await responses[1].json();
      if (!responses[1].ok) {
        throw new Error(
          techniciansData.message || "Failed to load technicians."
        );
      }
      setTechnicians(
        (techniciansData.technicians || []).filter((tech) => tech.isActive)
      );
    }
  };

  const loadDevices = async (customerId) => {
    if (!customerId) {
      setDevices([]);
      return;
    }

    const response = await fetch(
      `${API_URL}/devices?customerId=${customerId}`,
      { headers: authHeaders() }
    );
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load devices.");
    }

    setDevices(data.devices || []);
  };

  useEffect(() => {
    const init = async () => {
      try {
        setError("");
        await loadBaseData();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [isTechnician]);

  useEffect(() => {
    if (customerMode !== "existing" || !selectedCustomerId) {
      setDevices([]);
      setSelectedDeviceId("");
      return;
    }

    loadDevices(selectedCustomerId).catch((err) => setError(err.message));
  }, [customerMode, selectedCustomerId]);

  const ensureCustomer = async () => {
    if (customerMode === "existing") {
      if (!selectedCustomerId) {
        throw new Error("Select an existing customer.");
      }
      return selectedCustomerId;
    }

    const response = await fetch(`${API_URL}/customers`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify(newCustomer),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create customer.");
    }

    return data.customer._id;
  };

  const ensureDevice = async (customerId) => {
    if (deviceMode === "existing" && customerMode === "existing") {
      if (!selectedDeviceId) {
        throw new Error("Select an existing device.");
      }
      return selectedDeviceId;
    }

    const response = await fetch(`${API_URL}/devices`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({
        customer: customerId,
        ...newDevice,
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create device.");
    }

    return data.device._id;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (!isTechnician && !selectedTechnicianId) {
        throw new Error("Select a technician for this repair.");
      }
      if (!problemDescription.trim()) {
        throw new Error("Problem description is required.");
      }

      const customerId = await ensureCustomer();
      const deviceId = await ensureDevice(customerId);

      const payload = {
        customer: customerId,
        device: deviceId,
        problemDescription: problemDescription.trim(),
        repairCost: repairCost === "" ? 0 : Number(repairCost),
        estimatedDuration:
          estimatedDuration === "" ? null : Number(estimatedDuration),
        actualDuration: actualDuration === "" ? null : Number(actualDuration),
      };

      if (!isTechnician) {
        payload.technician = selectedTechnicianId;
      }

      const response = await fetch(`${API_URL}/repairs`, {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create repair.");
      }

      setSuccess(
        `Repair ${data.repair?.repairId || ""} registered successfully.`
      );
      const destination = isTechnician
        ? "/technician-dashboard/repairs"
        : "/admin-dashboard/repairs";
      setTimeout(() => navigate(destination), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="staff-empty">Loading form data...</div>;
  }

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <h1>Add Repair</h1>
          <p>
            {isTechnician
              ? `Register a repair. It will be assigned to you (${user?.name || "current technician"}).`
              : "Register a laptop repair and assign a technician."}
          </p>
        </div>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}
      {success ? <div className="staff-alert success">{success}</div> : null}

      <form className="staff-panel" style={{ padding: 20 }} onSubmit={handleSubmit}>
        <div className="staff-form-grid">
          <div className="staff-field full">
            <label>Customer source</label>
            <select
              className="staff-select"
              value={customerMode}
              onChange={(event) => setCustomerMode(event.target.value)}
            >
              <option value="existing">Use existing customer</option>
              <option value="new">Register new walk-in customer</option>
            </select>
          </div>

          {customerMode === "existing" ? (
            <div className="staff-field full">
              <label>Customer</label>
              <select
                className="staff-select"
                value={selectedCustomerId}
                onChange={(event) => setSelectedCustomerId(event.target.value)}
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
          ) : (
            <>
              <div className="staff-field">
                <label>Full Name</label>
                <input
                  className="staff-input"
                  value={newCustomer.name}
                  onChange={(event) =>
                    setNewCustomer((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="staff-field">
                <label>Email</label>
                <input
                  className="staff-input"
                  type="email"
                  value={newCustomer.email}
                  onChange={(event) =>
                    setNewCustomer((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="staff-field full">
                <label>Phone</label>
                <input
                  className="staff-input"
                  value={newCustomer.phone}
                  onChange={(event) =>
                    setNewCustomer((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                  required
                />
              </div>
            </>
          )}

          <div className="staff-field full">
            <label>Device source</label>
            <select
              className="staff-select"
              value={customerMode === "new" ? "new" : deviceMode}
              onChange={(event) => setDeviceMode(event.target.value)}
              disabled={customerMode === "new"}
            >
              <option value="existing">Use existing device</option>
              <option value="new">Register new device</option>
            </select>
          </div>

          {deviceMode === "existing" && customerMode === "existing" ? (
            <div className="staff-field full">
              <label>Device</label>
              <select
                className="staff-select"
                value={selectedDeviceId}
                onChange={(event) => setSelectedDeviceId(event.target.value)}
                required
              >
                <option value="">Select device</option>
                {devices.map((device) => (
                  <option key={device._id} value={device._id}>
                    {device.brand} {device.model}
                    {device.serialNumber ? ` · ${device.serialNumber}` : ""}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <>
              <div className="staff-field">
                <label>Brand</label>
                <input
                  className="staff-input"
                  value={newDevice.brand}
                  onChange={(event) =>
                    setNewDevice((current) => ({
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
                  value={newDevice.model}
                  onChange={(event) =>
                    setNewDevice((current) => ({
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
                  value={newDevice.serialNumber}
                  onChange={(event) =>
                    setNewDevice((current) => ({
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
                  value={newDevice.physicalCondition}
                  onChange={(event) =>
                    setNewDevice((current) => ({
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
                  value={newDevice.specifications}
                  onChange={(event) =>
                    setNewDevice((current) => ({
                      ...current,
                      specifications: event.target.value,
                    }))
                  }
                />
              </div>
            </>
          )}

          {!isTechnician ? (
            <div className="staff-field full">
              <label>Assign Technician</label>
              <select
                className="staff-select"
                value={selectedTechnicianId}
                onChange={(event) =>
                  setSelectedTechnicianId(event.target.value)
                }
                required
              >
                <option value="">Select technician</option>
                {technicians.map((technician) => (
                  <option key={technician.id} value={technician.id}>
                    {technician.name} · {technician.email}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="staff-field full">
              <label>Assigned Technician</label>
              <input
                className="staff-input"
                value={user?.name || "You (logged-in technician)"}
                disabled
              />
            </div>
          )}

          <div className="staff-field full">
            <label>Problem Description</label>
            <textarea
              className="staff-textarea"
              value={problemDescription}
              onChange={(event) => setProblemDescription(event.target.value)}
              required
            />
          </div>

          <div className="staff-field">
            <label>Repair Cost</label>
            <input
              className="staff-input"
              type="number"
              min="0"
              step="0.01"
              value={repairCost}
              onChange={(event) => setRepairCost(event.target.value)}
              placeholder="0"
            />
          </div>
          <div className="staff-field">
            <label>Estimated Duration (hours)</label>
            <input
              className="staff-input"
              type="number"
              min="0"
              step="0.5"
              value={estimatedDuration}
              onChange={(event) => setEstimatedDuration(event.target.value)}
              placeholder="e.g. 4"
            />
          </div>
          <div className="staff-field">
            <label>Actual Duration (hours)</label>
            <input
              className="staff-input"
              type="number"
              min="0"
              step="0.5"
              value={actualDuration}
              onChange={(event) => setActualDuration(event.target.value)}
              placeholder="Optional"
            />
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <button type="submit" className="staff-btn" disabled={submitting}>
            {submitting ? "Saving..." : "Create Repair"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default StaffAddRepair;
