import test from "node:test";
import assert from "node:assert/strict";
import { reactionIndex } from "../src/components/radial-menu/gesture.ts";

test("each reaction covers both sides of its displayed center", () => {
  for (let index = 0; index < 6; index++) {
    for (const offset of [-29, 0, 29]) {
      const angle = (index * 60 + offset) * Math.PI / 180;
      assert.equal(reactionIndex(Math.sin(angle), -Math.cos(angle), 6), index);
    }
  }
});
