
import { PingMeshStockDouble } from "@tests/units/@helpers/doubles/ping-stock.double";
import { describe, expect, it, vi } from "vitest";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { UpsertPingWork } from "#/modules/ping/mesh/works/upsert-ping.work";

interface SubjectReturn {
	work: UpsertPingWork;
	upsertSpy: ReturnType<typeof vi.spyOn>;
	stockDouble: PingMeshStockDouble;
	ping: PingSolid;
}

const subject = (): SubjectReturn => {
	const ping = new PingSolidBuilder().build();
	const stockDouble = new PingMeshStockDouble();
	const work = new UpsertPingWork(stockDouble);

	const upsertSpy = vi.spyOn(stockDouble, "upsert");

	return {
		work,
		upsertSpy,
		stockDouble,
		ping,
	};
};

describe(`${UpsertPingWork.name}`, () => {
	describe("Given a ping operation is processed by the work layer", () => {
		describe("When the stock persists the entity successfully", () => {
			it("Then should return a success wrapper", async () => {
				// Arrange
				const { work, upsertSpy, ping } = subject();

				// Act
				const result = await work.execute(ping);

				// Assert
				expect(upsertSpy).toHaveBeenCalledTimes(1);
				expect(upsertSpy).toHaveBeenCalledWith(ping);

				expect(result.hasFailure()).toBe(false);
				expect(result.unwrap()).toBeUndefined();
			});
		});

		describe("When the stock rejects the operation due to business or database constraints", () => {
			it("Then should intercept and return the failure wrapper", async () => {
				// Arrange
				const { work, upsertSpy, stockDouble, ping } = subject();

				await stockDouble.upsert(ping);
				upsertSpy.mockClear();

				// Act
				const result = await work.execute(ping);

				// Assert
				expect(upsertSpy).toHaveBeenCalledTimes(1);
				expect(upsertSpy).toHaveBeenCalledWith(ping);

				expect(result.hasFailure()).toBe(true);
				expect(result.unwrapFail()).toBeDefined();
			});
		});
	});
});
