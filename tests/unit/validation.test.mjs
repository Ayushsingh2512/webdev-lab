import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validateEmail,
  validateContact,
  hasErrors,
} from "../../app/exp4/_lib/validation.ts";

describe("app/exp4/_lib/validation.ts", () => {
  describe("validateEmail", () => {
    it("accepts valid email addresses (including surrounding whitespace)", () => {
      assert.equal(validateEmail("student@brightpath.example"), undefined);
      assert.equal(validateEmail("  user.name+tag@sub.domain.co.uk  "), undefined);
    });

    it("rejects empty or whitespace-only emails", () => {
      assert.ok(validateEmail(""));
      assert.ok(validateEmail("   "));
    });

    it("rejects malformed emails and short TLDs", () => {
      assert.ok(validateEmail("plainaddress"));
      assert.ok(validateEmail("user@"));
      assert.ok(validateEmail("@domain.com"));
      assert.ok(validateEmail("user@domain.c"));
      assert.ok(validateEmail("user name@domain.com"));
    });
  });

  describe("validateContact", () => {
    const validBase = {
      name: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "",
      subject: "Course Enrollment & Batch Dates",
      message: "Interested in the upcoming algorithms cohort.",
    };

    it("returns no errors for valid input without optional phone", () => {
      const errors = validateContact(validBase);
      assert.equal(hasErrors(errors), false);
      assert.deepEqual(errors, {});
    });

    it("accepts valid optional phone formats", () => {
      const errors = validateContact({
        ...validBase,
        phone: "+91 (987) 654-3210",
      });
      assert.equal(hasErrors(errors), false);
    });

    it("rejects invalid optional phone when provided", () => {
      const tooShort = validateContact({ ...validBase, phone: "12345" });
      assert.ok(tooShort.phone);

      const badChars = validateContact({ ...validBase, phone: "abc-1234567" });
      assert.ok(badChars.phone);
    });

    it("enforces required fields and 10-character message boundary", () => {
      const nineChars = validateContact({ ...validBase, message: "123456789" });
      assert.ok(nineChars.message);

      const tenChars = validateContact({ ...validBase, message: "1234567890" });
      assert.equal(tenChars.message, undefined);

      const allMissing = validateContact({
        name: "   ",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
      assert.ok(allMissing.name);
      assert.ok(allMissing.email);
      assert.ok(allMissing.subject);
      assert.ok(allMissing.message);
      assert.equal(allMissing.phone, undefined);
      assert.equal(hasErrors(allMissing), true);
    });
  });

  describe("hasErrors", () => {
    it("returns false for empty or undefined-valued records", () => {
      assert.equal(hasErrors({}), false);
      assert.equal(hasErrors({ name: undefined, email: "" }), false);
    });

    it("returns true when at least one field has a non-empty message", () => {
      assert.equal(hasErrors({ name: "Required" }), true);
    });
  });
});
