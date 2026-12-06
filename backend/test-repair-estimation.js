/**
 * Estimation unit + integration checks.
 * Run: node test-repair-estimation.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const Repair = require("./models/Repair");
const Customer = require("./models/Customer");
const Device = require("./models/Device");
const User = require("./models/User");
const {
  median,
  calendarDaysBetween,
  addCalendarDays,
  buildCategoryEstimate,
} = require("./utils/repairEstimation");

function assert(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`PASS  ${message}`);
}

async function run() {
  console.log("\n=== Median / calendar helpers ===\n");
  assert(median([3, 4, 5, 4, 6]) === 4, "Median of 3,4,4,5,6 is 4");
  assert(median([2, 4]) === 3, "Median of even list averages middle pair");
  assert(
    calendarDaysBetween("2026-01-01", "2026-01-05") === 4,
    "Calendar days between Jan 1 and Jan 5 is 4"
  );
  assert(
    addCalendarDays("2026-01-01", 4).toDateString() ===
      new Date(2026, 0, 5).toDateString(),
    "Add 4 calendar days lands on Jan 5"
  );

  await mongoose.connect(process.env.MONGO_URI);
  console.log("\n=== DB estimation scenarios ===\n");

  const stamp = Date.now();
  const tech =
    (await User.findOne({ role: "technician", isActive: true })) ||
    (await User.findOne({ role: "admin" }));

  if (!tech) {
    throw new Error("No technician/admin user available for seeding.");
  }

  const customer = await Customer.create({
    name: `Estimate Test ${stamp}`,
    email: `estimate.test.${stamp}@example.com`,
    phone: `97${String(stamp).slice(-8)}`,
  });

  const device = await Device.create({
    customer: customer._id,
    brand: "TestBrand",
    model: `EstimateModel-${stamp}`,
    serialNumber: `EST${stamp}`,
  });

  const durations = [3, 4, 5, 4, 6];
  const seeded = [];

  for (let i = 0; i < durations.length; i += 1) {
    const receivedAt = new Date("2026-01-01T10:00:00");
    const completedAt = addCalendarDays(receivedAt, durations[i]);
    const repair = await Repair.create({
      repairId: `RT-EST-${stamp}-${i}`,
      customer: customer._id,
      device: device._id,
      technician: tech._id,
      problemDescription: `Seeded screen issue ${i}`,
      issueCategory: "Screen Problem",
      repairStatus: "Completed",
      receivedAt,
      completedAt,
      actualCompletionDate: completedAt,
      isDeleted: false,
    });
    seeded.push(repair);
  }

  // Archived twin should be ignored
  const archived = await Repair.create({
    repairId: `RT-EST-${stamp}-ARCH`,
    customer: customer._id,
    device: device._id,
    technician: tech._id,
    problemDescription: "Archived screen issue",
    issueCategory: "Screen Problem",
    repairStatus: "Completed",
    receivedAt: new Date("2026-01-01"),
    completedAt: addCalendarDays(new Date("2026-01-01"), 20),
    actualCompletionDate: addCalendarDays(new Date("2026-01-01"), 20),
    isDeleted: true,
    deletedAt: new Date(),
  });

  const auto = await buildCategoryEstimate("Screen Problem");
  assert(auto.canEstimate === true, "5+ similar completed repairs enable auto");
  assert(auto.estimatedDurationDays === 4, "Automatic median estimate is 4 days");
  assert(auto.sampleCount >= 5, "Sample count includes seeded repairs");

  const battery = await buildCategoryEstimate("Battery Problem");
  assert(
    battery.canEstimate === false,
    "Fewer than 5 Battery Problem repairs → manual required"
  );

  const none = await buildCategoryEstimate("Keyboard Problem");
  assert(
    none.canEstimate === false,
    "No Keyboard Problem history → manual required"
  );

  // Cleanup seeded docs
  await Repair.deleteMany({
    _id: { $in: [...seeded.map((r) => r._id), archived._id] },
  });
  await Device.deleteOne({ _id: device._id });
  await Customer.deleteOne({ _id: customer._id });

  console.log("\nCleanup complete. All estimation checks passed.\n");
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error("FAIL ", error.message);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(1);
});
