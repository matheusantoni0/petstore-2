
import { PingMeshStockDouble } from "@tests/units/@helpers/doubles/ping-stock.double";
import { describe, expect, it, vi } from "vitest";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { PingMeshStock } from "#/modules/ping/mesh/stocks/ping.mesh-stock";
import { ListAllPingsWork } from "#/modules/ping/mesh/works/list-all-pings.work";

interface SubjectReturn {
	work: ListAllPingsWork;
	listAllSpy: ReturnType<typeof vi.spyOn>;
	stockDouble: PingMeshStock;
	ping: PingSolid;
}

const subject = (): SubjectReturn => {
	const ping = new PingSolidBuilder().build();
	const stockDouble = new PingMeshStockDouble();
	const work = new ListAllPingsWork(stockDouble);

	const listAllSpy = vi.spyOn(stockDouble, "listAll");

	return {
		work,
		listAllSpy,
		stockDouble,
		ping,
	};
};

describe(`${ListAllPingsWork.name}`, () => {
	describe("Given a pings listing is requested from the work layer", () => {
		describe("When the stock returns existing registries successfully", () => {
			it("Then should return a success wrapper containing the pings collection", async () => {
				// Arrange
				const page = 1;
				const limit = 10;
				const { work, listAllSpy, stockDouble, ping } = subject();

				await stockDouble.upsert(ping);
				listAllSpy.mockClear();

				// Act
				const result = await work.execute(page, limit);

				// Assert
				expect(listAllSpy).toHaveBeenCalledTimes(1);
				expect(listAllSpy).toHaveBeenCalledWith(page, limit);

				expect(result.hasFailure()).toBe(false);
				expect(result.unwrap()).toEqual([ping]);
			});
		});

		describe("When the stock signals a failure condition", () => {
			it("Then should forward the domain failure wrapper", async () => {
				// Arrange
				const page = 1;
				const limit = 20;
				const { work, listAllSpy } = subject();

				// Act
				const result = await work.execute(page, limit);

				// Assert
				expect(listAllSpy).toHaveBeenCalledTimes(1);
				expect(listAllSpy).toHaveBeenCalledWith(page, limit);

				expect(result.hasFailure()).toBe(true);
				expect(result.unwrapFail()).toBeDefined();
			});
		});
	});
});
