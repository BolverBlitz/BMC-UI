import assert from "node:assert/strict";
import { test } from "node:test";

import { hasLowUplinkRate, qosTestBody } from "./qosPolicy.ts";

const row = (name, ingress = "", egress = "") => ({
  name,
  ingress,
  egress,
  priority: 0,
});

test("check requested uplink rates before hardware rounding", () => {
  assert.equal(hasLowUplinkRate([row("node1", "0.008")]), false);
  assert.equal(hasLowUplinkRate([row("ge0", "")]), false);
  assert.equal(hasLowUplinkRate([row("ge0", "10")]), false);
  for (const port of ["ge0", "ge1"]) {
    assert.equal(hasLowUplinkRate([row(port, "0", "10")]), false);
    assert.equal(hasLowUplinkRate([row(port, "9.999")]), true);
    assert.equal(hasLowUplinkRate([row(port, "", "0.008")]), true);
  }
});

test("the explicit API override is sent only after acknowledgement", () => {
  const rows = [row("ge0", "8", "")];
  assert.equal("allow_low_uplink_rates" in qosTestBody(rows, false), false);
  assert.deepEqual(qosTestBody(rows, true), {
    action: "test",
    ports: [{ name: "ge0", ingress: 8000, egress: 0, priority: 0 }],
    allow_low_uplink_rates: true,
  });
});
