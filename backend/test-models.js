
const User = require("./models/User");
const Customer = require("./models/Customer");
const Device = require("./models/Device");
const Repair = require("./models/Repair");
const StatusHistory = require("./models/StatusHistory");
const Notification = require("./models/Notification");

const models = [
  { name: "User", model: User },
  { name: "Customer", model: Customer },
  { name: "Device", model: Device },
  { name: "Repair", model: Repair },
  { name: "StatusHistory", model: StatusHistory },
  { name: "Notification", model: Notification },
];

async function testModels() {
  console.log("\nTesting RepairTrack database models...\n");

  let allPassed = true;

  for (const { name, model } of models) {
    try {
      await new model({}).validate();
      console.log(`${name}: Validation test failed`);
      allPassed = false;
    } catch (error) {
      if (error.name === "ValidationError") {
        console.log(`${name}: Required field validation working`);
      } else {
        console.log(`${name}: Unexpected error - ${error.message}`);
        allPassed = false;
      }
    }
  }

  // Test invalid User role
  const invalidUser = new User({
    name: "Test User",
    email: "test@example.com",
    password: "testpassword",
    role: "shopManager",
  });

  try {
    await invalidUser.validate();
    console.log("User role validation: Failed");
    allPassed = false;
  } catch (error) {
    if (error.name === "ValidationError" && error.errors.role) {
      console.log("User role validation: Working");
    } else {
      console.log("User role validation: Failed");
      allPassed = false;
    }
  }

  console.log(
    allPassed
      ? "\nAll model validation tests passed!"
      : "\nSome tests failed. Check the model files."
  );

  if (!allPassed) {
    process.exitCode = 1;
  }
}

testModels();
