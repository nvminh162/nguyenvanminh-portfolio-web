import assert from "node:assert/strict";
import test from "node:test";
import { isRateLimited, validateContact } from "../src/app/api/contact/request-policy.ts";

const contact = {
  fullName: "Test Sender",
  email: "sender@example.com",
  message: "Let's discuss a project.",
};

test("contact validation trims fields and rejects malformed requests", () => {
  assert.deepEqual(validateContact({ ...contact, message: ` ${contact.message} ` }), { data: contact });
  for (const input of [null, {}, { ...contact, fullName: "   " }, { ...contact, email: "invalid" }]) {
    assert.ok(validateContact(input).error);
  }
  for (const length of [9, 10, 3000, 3001]) {
    const result = validateContact({ ...contact, message: "a".repeat(length) });
    assert.equal(Boolean(result.data), length === 10 || length === 3000);
  }
});

test("the honeypot silently discards mail and the spam filter rejects links", () => {
  assert.deepEqual(validateContact({ _hp: "filled" }), { ignore: true });
  assert.ok(validateContact({ ...contact, message: "See https://example.com" }).error);
});

test("the contact limit is a rolling hour per sender", () => {
  const hour = 3_600_000;
  for (const time of [0, 100, 200]) assert.equal(isRateLimited("first", time), false);
  assert.equal(isRateLimited("first", hour - 1), true);
  assert.equal(isRateLimited("second", hour - 1), false);
  assert.equal(isRateLimited("first", hour), false);
  assert.equal(isRateLimited("first", hour + 1), true);
  assert.equal(isRateLimited("first", hour * 3), false);
});
