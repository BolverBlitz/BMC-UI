export interface QosDraft {
  name: string;
  ingress: string;
  egress: string;
  priority: number;
}

const LOW_UPLINK_RATE_KBIT = 10_000;

function toKbit(value: string) {
  const rate = Number(value);
  return rate > 0 ? Math.max(1, Math.round(rate * 1000)) : 0;
}

export function hasLowUplinkRate(rows: readonly QosDraft[]) {
  return rows.some(
    (row) =>
      (row.name === "ge0" || row.name === "ge1") &&
      [row.ingress, row.egress].some((value) => {
        const rate = toKbit(value);
        return rate > 0 && rate < LOW_UPLINK_RATE_KBIT;
      })
  );
}

export function qosTestBody(
  rows: readonly QosDraft[],
  allowLowUplinkRates: boolean
) {
  return {
    action: "test" as const,
    ports: rows.map((row) => ({
      ...row,
      ingress: toKbit(row.ingress),
      egress: toKbit(row.egress),
    })),
    ...(allowLowUplinkRates ? { allow_low_uplink_rates: true } : {}),
  };
}
