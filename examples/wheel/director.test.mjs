import test from "node:test";
import assert from "node:assert/strict";
import { createCanvas } from "@napi-rs/canvas";
import { direct, reframe } from "../../src/publishing/theme/director.mjs";
import { film, model, sample, events } from "./film.mjs";

test("presentation and exposure clocks diverge without moving cut boundaries", () => {
  assert.equal(film.frame(4.99).id, "establish");
  assert.equal(film.frame(5.24).seconds, 5);
  assert.equal(film.frame(5.25).seconds, 5.25);
  assert.equal(film.frame(10).id, "exposures");
  assert.throws(() =>
    direct({ duration: 2, model, shots: [{ at: 1, id: "late", draw() {} }] }),
  );
  const ticks = events().result.filter(([t, k]) => t >= 24 && k === "fast");
  assert.equal(ticks.length, 60);
});
test("spoke identity differs from the nearest visible match", () => {
  assert.equal(sample(0, 4).apparent, -5);
  assert.equal(sample(0, 10).apparent, 10);
  assert.equal(model(0.25).angle, 25);
});
test("projected labels land on the actual pixels; backward seek is deterministic", () => {
  const canvas = createCanvas(1920, 1080),
    c = canvas.getContext("2d");
  const project = reframe(c, [0, 0, 200, 200], [0, 0, 100], (ctx) =>
    ctx.fillRect(10, 10, 1, 1),
  );
  assert.equal(c.getImageData(...project([10, 10]), 1, 1).data[3], 255);
  film.paint(c, 17);
  const before = Buffer.from(canvas.data());
  film.paint(c, 29);
  film.paint(c, 17);
  assert.ok(before.equals(canvas.data()));
});
