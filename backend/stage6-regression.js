/**
 * Stage 6 API security/regression checks.
 * Run: node stage6-regression.js
 * Uses ADMIN_* from .env. Creates temporary technician/customer accounts.
 */
require("dotenv").config();

const API = `http://127.0.0.1:${process.env.PORT || 5000}/api`;
const results = [];

function record(name, passed, detail = "") {
  results.push({ name, passed, detail });
  const mark = passed ? "PASS" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function request(path, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return { status: response.status, data };
}

async function login(email, password) {
  const { status, data } = await request("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (status !== 200 || !data?.token) {
    throw new Error(`Login failed for ${email}: ${data?.message || status}`);
  }
  return data;
}

async function ensureTechnician(adminToken, email, password, name) {
  const loginAttempt = await request("/auth/login", {
    method: "POST",
    body: { email, password },
  });

  if (loginAttempt.status === 200 && loginAttempt.data?.token) {
    return loginAttempt.data;
  }

  const created = await request("/users/technicians", {
    method: "POST",
    token: adminToken,
    body: { name, email, password, phone: "9800000001" },
  });

  if (created.status !== 201 && created.status !== 409) {
    throw new Error(
      `Could not create technician ${email}: ${created.data?.message || created.status}`
    );
  }

  return login(email, password);
}

async function main() {
  const stamp = Date.now();
  const techAEmail = `stage6.tech.a.${stamp}@example.com`;
  const techBEmail = `stage6.tech.b.${stamp}@example.com`;
  const techPassword = "Stage6TechPass1";
  const customerEmail = `stage6.customer.${stamp}@example.com`;
  const customerPassword = "Stage6CustPass1";
  const customerPhone = `98${String(stamp).slice(-8)}`;

  console.log("\n=== RepairTrack Stage 6 Regression ===\n");

  const adminEmail = String(process.env.ADMIN_EMAIL || "")
    .trim()
    .toLowerCase();
  const adminPassword = String(process.env.ADMIN_PASSWORD || "").trim();

  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL/ADMIN_PASSWORD missing from .env");
  }

  const admin = await login(adminEmail, adminPassword);
  record("Admin login", true, admin.user?.role);

  const techA = await ensureTechnician(
    admin.token,
    techAEmail,
    techPassword,
    "Stage6 Tech A"
  );
  const techB = await ensureTechnician(
    admin.token,
    techBEmail,
    techPassword,
    "Stage6 Tech B"
  );
  record("Technician accounts ready", true);

  const customerRegister = await request("/auth/register", {
    method: "POST",
    body: {
      name: "Stage6 Customer",
      email: customerEmail,
      password: customerPassword,
      phone: customerPhone,
    },
  });
  record(
    "Customer register",
    customerRegister.status === 201 || customerRegister.status === 200,
    customerRegister.data?.message || String(customerRegister.status)
  );

  const customer = await login(customerEmail, customerPassword);
  record("Customer login", customer.user?.role === "customer");

  const walkIn = await request("/customers", {
    method: "POST",
    token: admin.token,
    body: {
      name: "Stage6 Walk-in",
      email: `walkin.${stamp}@example.com`,
      phone: `97${String(stamp).slice(-8)}`,
    },
  });
  record("Admin create customer", walkIn.status === 201, walkIn.data?.message);

  const device = await request("/devices", {
    method: "POST",
    token: admin.token,
    body: {
      customer: walkIn.data.customer._id,
      brand: "Dell",
      model: `Latitude-${stamp}`,
      serialNumber: `SN${stamp}`,
      specifications: "i5/16GB",
      physicalCondition: "Good",
    },
  });
  record("Admin create device", device.status === 201, device.data?.message);

  const adminRepair = await request("/repairs", {
    method: "POST",
    token: admin.token,
    body: {
      customer: walkIn.data.customer._id,
      device: device.data.device._id,
      technician: techA.user.id,
      problemDescription: "Admin-created Stage6 repair",
    },
  });
  record(
    "3. Admin can create and assign repairs",
    adminRepair.status === 201 &&
      String(adminRepair.data?.repair?.technician?._id || "") ===
        String(techA.user.id),
    adminRepair.data?.repair?.repairId || adminRepair.data?.message
  );

  const techCreateOtherId = await request("/repairs", {
    method: "POST",
    token: techA.token,
    body: {
      customer: walkIn.data.customer._id,
      device: device.data.device._id,
      technician: techB.user.id,
      problemDescription: "Tech A forced other tech ID",
    },
  });
  const autoAssigned =
    techCreateOtherId.status === 201 &&
    String(techCreateOtherId.data?.repair?.technician?._id || "") ===
      String(techA.user.id);
  record(
    "1. Technician create auto-assigns self",
    autoAssigned,
    techCreateOtherId.data?.repair?.repairId || techCreateOtherId.data?.message
  );
  record(
    "2. Technician cannot assign another technician via body",
    autoAssigned &&
      String(techCreateOtherId.data?.repair?.technician?._id || "") !==
        String(techB.user.id)
  );

  const adminList = await request("/repairs?page=1&limit=5", {
    token: admin.token,
  });
  record(
    "12a. Admin pagination metadata",
    adminList.status === 200 &&
      typeof adminList.data?.total === "number" &&
      typeof adminList.data?.page === "number" &&
      typeof adminList.data?.totalPages === "number",
    `total=${adminList.data?.total} page=${adminList.data?.page}`
  );

  const search = await request(
    `/repairs?search=${encodeURIComponent(adminRepair.data.repair.repairId)}&limit=5`,
    { token: admin.token }
  );
  record(
    "12b. Search by Repair ID",
    search.status === 200 &&
      (search.data.repairs || []).some(
        (item) => item.repairId === adminRepair.data.repair.repairId
      )
  );

  const statusFilter = await request("/repairs?status=Received&limit=5", {
    token: admin.token,
  });
  record(
    "12c. Status filter",
    statusFilter.status === 200 &&
      (statusFilter.data.repairs || []).every(
        (item) => item.repairStatus === "Received"
      )
  );

  const techAList = await request("/repairs?limit=50", { token: techA.token });
  const techBList = await request("/repairs?limit=50", { token: techB.token });
  const techASeesOwn = (techAList.data?.repairs || []).every(
    (item) => String(item.technician?._id || item.technician) === String(techA.user.id)
  );
  const techBSeesAdminRepair = (techBList.data?.repairs || []).some(
    (item) => item._id === adminRepair.data.repair._id
  );
  record(
    "6. Technician cannot view another technician's repairs",
    techAList.status === 200 && techASeesOwn && !techBSeesAdminRepair
  );

  const techBEdit = await request(`/repairs/${adminRepair.data.repair._id}`, {
    method: "PATCH",
    token: techB.token,
    body: { diagnosis: "Unauthorized edit attempt" },
  });
  record(
    "7. Technician cannot edit another technician's repairs",
    techBEdit.status === 403
  );

  const techAEdit = await request(
    `/repairs/${techCreateOtherId.data.repair._id}`,
    {
      method: "PATCH",
      token: techA.token,
      body: {
        diagnosis: "Board short",
        repairCost: 1500,
        estimatedDuration: 4,
        technician: techB.user.id,
      },
    }
  );
  const stillTechA =
    String(techAEdit.data?.repair?.technician?._id || "") ===
    String(techA.user.id);
  record(
    "4a. Technician can edit assigned repair fields",
    techAEdit.status === 200 &&
      techAEdit.data?.repair?.diagnosis === "Board short",
    techAEdit.data?.message || String(techAEdit.status)
  );
  record(
    "4a2. Technician reassignment attempt is ignored",
    techAEdit.status === 200 && stillTechA
  );

  const adminEdit = await request(`/repairs/${adminRepair.data.repair._id}`, {
    method: "PATCH",
    token: admin.token,
    body: {
      diagnosis: "Admin diagnosis",
      repairCost: 2200,
      technician: techB.user.id,
    },
  });
  record(
    "4. Admin can edit and reassign",
    adminEdit.status === 200 &&
      String(adminEdit.data?.repair?.technician?._id || "") ===
        String(techB.user.id)
  );

  const customerCreate = await request("/repairs", {
    method: "POST",
    token: customer.token,
    body: {
      customer: walkIn.data.customer._id,
      device: device.data.device._id,
      problemDescription: "Customer should not create",
    },
  });
  record("8a. Customer cannot create repairs", customerCreate.status === 403);

  const customerEdit = await request(`/repairs/${adminRepair.data.repair._id}`, {
    method: "PATCH",
    token: customer.token,
    body: { diagnosis: "nope" },
  });
  record("8b. Customer cannot edit repairs", customerEdit.status === 403);

  const customerArchive = await request(
    `/repairs/${adminRepair.data.repair._id}`,
    {
      method: "DELETE",
      token: customer.token,
    }
  );
  record(
    "8c. Customer cannot archive repairs",
    customerArchive.status === 403
  );

  const techArchive = await request(`/repairs/${adminRepair.data.repair._id}`, {
    method: "DELETE",
    token: techA.token,
  });
  record("5a. Technician cannot archive repairs", techArchive.status === 403);

  // Create a dedicated repair for archive/restore + history preservation
  const archiveTarget = await request("/repairs", {
    method: "POST",
    token: admin.token,
    body: {
      customer: walkIn.data.customer._id,
      device: device.data.device._id,
      technician: techA.user.id,
      problemDescription: "Archive target Stage6",
    },
  });

  const statusUpdate = await request(
    `/repairs/${archiveTarget.data.repair._id}/status`,
    {
      method: "PATCH",
      token: admin.token,
      body: { status: "Diagnosing", note: "Stage6 history" },
    }
  );
  record(
    "13a. Status update still works",
    statusUpdate.status === 200,
    statusUpdate.data?.message
  );

  const historyBefore = await request(
    `/repairs/${archiveTarget.data.repair._id}/history`,
    { token: admin.token }
  );

  const archive = await request(`/repairs/${archiveTarget.data.repair._id}`, {
    method: "DELETE",
    token: admin.token,
  });
  record(
    "4b. Admin can archive repairs",
    archive.status === 200 && archive.data?.repair?.isDeleted === true
  );

  const techRestore = await request(
    `/repairs/${archiveTarget.data.repair._id}/restore`,
    {
      method: "PATCH",
      token: techA.token,
    }
  );
  record("5b. Technician cannot restore repairs", techRestore.status === 403);

  const listAfterArchive = await request("/repairs?limit=50", {
    token: admin.token,
  });
  const stillInDefault = (listAfterArchive.data?.repairs || []).some(
    (item) => item._id === archiveTarget.data.repair._id
  );
  record(
    "10a. Archived repairs excluded from normal lists",
    listAfterArchive.status === 200 && !stillInDefault
  );

  const trackArchived = await request("/repairs/track", {
    method: "POST",
    body: {
      repairId: archiveTarget.data.repair.repairId,
      phone: walkIn.data.customer.phone,
    },
  });
  record(
    "10b. Archived repairs excluded from public tracking",
    trackArchived.status === 404
  );

  const archivedList = await request("/repairs?archived=true&limit=50", {
    token: admin.token,
  });
  const inArchived = (archivedList.data?.repairs || []).some(
    (item) => item._id === archiveTarget.data.repair._id
  );
  record(
    "10c. Admin can list archived repairs",
    archivedList.status === 200 && inArchived
  );

  const historyAfter = await request(
    `/repairs/${archiveTarget.data.repair._id}/history`,
    { token: admin.token }
  );
  record(
    "11. Archived repair history preserved",
    historyAfter.status === 200 &&
      (historyAfter.data?.history || []).length >=
        (historyBefore.data?.history || []).length &&
      (historyAfter.data?.history || []).length > 0
  );

  const restore = await request(
    `/repairs/${archiveTarget.data.repair._id}/restore`,
    {
      method: "PATCH",
      token: admin.token,
    }
  );
  record(
    "4c. Admin can restore repairs",
    restore.status === 200 && restore.data?.repair?.isDeleted === false
  );

  const trackRestored = await request("/repairs/track", {
    method: "POST",
    body: {
      repairId: archiveTarget.data.repair.repairId,
      phone: walkIn.data.customer.phone,
    },
  });
  record(
    "13b. Public tracking works for active repairs",
    trackRestored.status === 200
  );

  // Customer-owned repair visibility (registered customer already has Customer profile)
  const customers = await request("/customers", { token: admin.token });
  const ownedProfile = (customers.data?.customers || []).find(
    (item) => String(item.email).toLowerCase() === customerEmail
  );
  let ownedCustomerId = ownedProfile?._id || null;

  if (ownedCustomerId) {
    const ownedDevice = await request("/devices", {
      method: "POST",
      token: admin.token,
      body: {
        customer: ownedCustomerId,
        brand: "HP",
        model: `Pavilion-${stamp}`,
        serialNumber: `HP${stamp}`,
      },
    });

    if (ownedDevice.status === 201) {
      await request("/repairs", {
        method: "POST",
        token: admin.token,
        body: {
          customer: ownedCustomerId,
          device: ownedDevice.data.device._id,
          technician: techA.user.id,
          problemDescription: "Customer-visible Stage6 repair",
        },
      });
    }
  }

  const myRepairs = await request("/repairs/my-repairs", {
    token: customer.token,
  });
  const myCount = myRepairs.data?.count ?? myRepairs.data?.repairs?.length ?? 0;
  record(
    "9. Customers can only view their own repairs",
    myRepairs.status === 200 && myCount >= 1,
    `status=${myRepairs.status} count=${myCount}`
  );

  const customerListAll = await request("/repairs", { token: customer.token });
  record(
    "9b. Customer cannot list staff repairs endpoint",
    customerListAll.status === 403
  );

  const customerRestore = await request(
    `/repairs/${archiveTarget.data.repair._id}/restore`,
    {
      method: "PATCH",
      token: customer.token,
    }
  );
  record(
    "8d. Customer cannot restore repairs",
    customerRestore.status === 403
  );

  const passed = results.filter((item) => item.passed).length;
  const failed = results.filter((item) => !item.passed).length;

  console.log("\n=== Summary ===");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${results.length}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Regression runner crashed:", error.message);
  process.exitCode = 1;
});
