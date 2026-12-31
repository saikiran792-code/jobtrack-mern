const assert = require("node:assert/strict");
const { test } = require("node:test");
const { hashPassword, verifyPassword } = require("../src/services/password.service");
const { registerSchema } = require("../src/validators/auth.validator");
const { createJobSchema, listJobsQuerySchema, updateJobSchema } = require("../src/validators/job.validator");

test("registration normalizes email and rejects short passwords", () => {
  const valid = registerSchema.safeParse({ name: "Ada", email: "ADA@example.com", password: "long-enough-pass" });
  const invalid = registerSchema.safeParse({ name: "Ada", email: "ada@example.com", password: "short" });

  assert.equal(valid.success, true);
  assert.equal(valid.data.email, "ada@example.com");
  assert.equal(invalid.success, false);
});

test("job validation enforces required fields, salary order, and bounded pagination", () => {
  assert.equal(createJobSchema.safeParse({ company: "Acme", position: "Engineer" }).success, true);
  assert.equal(createJobSchema.safeParse({ company: "Acme", position: "Engineer", salaryMin: 200, salaryMax: 100 }).success, false);
  assert.equal(updateJobSchema.safeParse({}).success, false);
  assert.equal(listJobsQuerySchema.safeParse({ page: "1", limit: "100" }).success, true);
  assert.equal(listJobsQuerySchema.safeParse({ limit: "101" }).success, false);
});

test("password hashes verify the correct password and reject another", async () => {
  const hash = await hashPassword("a-long-test-password");

  assert.equal(await verifyPassword("a-long-test-password", hash), true);
  assert.equal(await verifyPassword("a-different-password", hash), false);
  assert.equal(await verifyPassword("anything", "invalid-hash"), false);
});
