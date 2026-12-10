import { describe, expect, test as it } from "bun:test";

import {
  displayDateValue,
  formatDateValue,
  parseDateValue,
} from "./date-value";

describe("date value", () => {
  it("round-trips a date", () => {
    const parts = parseDateValue("2026-03-05", "date");

    expect(parts.date?.getDate()).toBe(5);
    expect(formatDateValue(parts, "date")).toBe("2026-03-05");
  });

  it("round-trips a datetime and defaults the time to midnight", () => {
    expect(
      formatDateValue(
        parseDateValue("2026-03-05T14:30", "datetime"),
        "datetime",
      ),
    ).toBe("2026-03-05T14:30");
    expect(
      formatDateValue(
        { date: new Date(2026, 2, 5), hour: null, minute: null },
        "datetime",
      ),
    ).toBe("2026-03-05T00:00");
  });

  it("a time needs both parts", () => {
    expect(
      formatDateValue({ date: null, hour: 9, minute: null }, "time"),
    ).toBeNull();
    expect(formatDateValue({ date: null, hour: 9, minute: 5 }, "time")).toBe(
      "09:05",
    );
  });

  it("reads an invalid value as empty", () => {
    expect(parseDateValue("garbage", "date").date).toBeNull();
    expect(displayDateValue("", "date", "pt-BR")).toBe("");
    expect(displayDateValue("14:30", "time", "pt-BR")).toBe("14:30");
  });
});
