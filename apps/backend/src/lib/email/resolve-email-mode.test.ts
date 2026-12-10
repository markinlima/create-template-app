import { describe, expect, it } from "bun:test";

import { resolveEmailMode } from "./resolve-email-mode";

const complete = {
	NODEMAILER_FROM: "app@example.com",
	NODEMAILER_HOST: "smtp.example.com",
	NODEMAILER_PORT: 587,
	NODEMAILER_USER: "user",
	NODEMAILER_PASS: "pass",
};

describe("resolveEmailMode", () => {
	it("sends by SMTP when every setting is there", () => {
		expect(resolveEmailMode({ settings: complete, nodeEnv: "production" })).toEqual({
			mode: "smtp",
			from: "app@example.com",
			host: "smtp.example.com",
			port: 587,
			user: "user",
			pass: "pass",
		});
	});

	it("prints in the console outside production when nothing is set", () => {
		const result = resolveEmailMode({ settings: {}, nodeEnv: "development" } as never);

		expect(result.mode).toBe("console");
	});

	it("names what is missing when only some settings are set", () => {
		const result = resolveEmailMode({
			settings: { ...complete, NODEMAILER_PASS: undefined, NODEMAILER_PORT: undefined },
			nodeEnv: "development",
		});

		expect(result).toEqual({ mode: "console", missing: ["NODEMAILER_PORT", "NODEMAILER_PASS"] });
	});

	it("is unavailable in production, never in console mode", () => {
		const result = resolveEmailMode({ settings: { ...complete, NODEMAILER_HOST: undefined }, nodeEnv: "production" });

		expect(result).toEqual({ mode: "unavailable", missing: ["NODEMAILER_HOST"] });
	});
});
