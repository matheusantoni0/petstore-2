
import { PingMeshStockDouble } from "@tests/units/@helpers/doubles/ping-stock.double";
import { describe, expect, it, vi } from "vitest";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { PingIdEdgeBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/edges/ping-id.edge.builder";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { PingMeshStock } from "#/modules/ping/mesh/stocks/ping.mesh-stock";
import { GetPingByPingIdWork } from "#/modules/ping/mesh/works/get-ping-by-ping-id.work";


interface SubjectReturn {
	work: GetPingByPingIdWork;
	getPingByPingIdSpy: ReturnType<typeof vi.spyOn>;
	stockDouble: PingMeshStock;
	ping: PingSolid;
}

const subject = (): SubjectReturn => {
	const ping = new PingSolidBuilder().build();
	const stockDouble = new PingMeshStockDouble();
	const work = new GetPingByPingIdWork(stockDouble);

	const getPingByPingIdSpy = vi.spyOn(stockDouble, "getPingByPingId");

	return {
		work,
		getPingByPingIdSpy,
		stockDouble,
		ping,
	};
};

describe(`${GetPingByPingIdWork.name}`, () => {
	describe("Given a ping retrieval is processed by the work layer", () => {
		describe("When the stock finds the entity successfully", () => {
			it("Then should return a success wrapper containing the found ping", async () => {
				// Arrange
				const { work, getPingByPingIdSpy, stockDouble, ping } = subject();

				await stockDouble.upsert(ping);
				getPingByPingIdSpy.mockClear();

				// Act
				const result = await work.execute(ping.id);

				// Assert
				expect(getPingByPingIdSpy).toHaveBeenCalledTimes(1);
				expect(getPingByPingIdSpy).toHaveBeenCalledWith(ping.id);

				expect(result.hasFailure()).toBe(false);
				expect(result.unwrap()).toEqual(ping);
			});
		});

		describe("When the stock fails to find the entity", () => {
			it("Then should intercept and forward the failure wrapper", async () => {
				// Arrange
				const { work, getPingByPingIdSpy } = subject();
				const missingPingId = new PingIdEdgeBuilder().build();

				// Act
				const result = await work.execute(missingPingId);

				// Assert
				expect(getPingByPingIdSpy).toHaveBeenCalledTimes(1);
				expect(getPingByPingIdSpy).toHaveBeenCalledWith(missingPingId);

				expect(result.hasFailure()).toBe(true);
				expect(result.unwrapFail()).toBeDefined();
			});
		});
	});
});
