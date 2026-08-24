
import { PingMeshStockDouble } from "@tests/units/@helpers/doubles/ping-stock.double";
import { describe, expect, it, vi } from "vitest";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { DeletePingByPingIdWork } from "#/modules/ping/mesh/works/delete-ping-by-ping-id.work";

interface SubjectReturn {
	work: DeletePingByPingIdWork;
	deleteSpy: ReturnType<typeof vi.spyOn>;
	stockDouble: PingMeshStockDouble;
	ping: PingSolid;
}

const subject = (): SubjectReturn => {
	const ping = new PingSolidBuilder().build();
	const stockDouble = new PingMeshStockDouble();
	const work = new DeletePingByPingIdWork(stockDouble);

	const deleteSpy = vi.spyOn(stockDouble, "deletePingByPingId");

	return {
		work,
		deleteSpy,
		stockDouble,
		ping,
	};
};

describe(`${DeletePingByPingIdWork.name}`, () => {
	describe("Given a ping deletion is processed by the work layer", () => {
		describe("When the stock deletes the record successfully", () => {
			it("Then should return a success wrapper", async () => {
				// Arrange
				const { work, deleteSpy, stockDouble, ping } = subject();

				await stockDouble.upsert(ping);
				deleteSpy.mockClear();

				// Act
				const result = await work.execute(ping.id);

				// Assert
				expect(deleteSpy).toHaveBeenCalledTimes(1);
				expect(deleteSpy).toHaveBeenCalledWith(ping.id);

				expect(result.hasFailure()).toBe(false);
				expect(result.unwrap()).toBeUndefined();
			});
		});
	});
});
