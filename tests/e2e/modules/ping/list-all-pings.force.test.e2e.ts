
import { HttpStatusCodePoint } from "@atlantjs/arch";
import { diContainer, FakeServer } from "@atlantjs/backend";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import {
	LIST_ALL_PINGS_METHOD,
	LIST_ALL_PINGS_URL,
} from "#/@shared/petstore-2-shared/ping/routes/list-all-pings.route";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { PingBoundaryStock } from "#/modules/ping/boundary/stocks/ping.boundary-stock";
import { pingStitchPoint } from "#/modules/ping/stitch/ping.stitch-points";

interface SubjectReturn {
	pingStock: PingBoundaryStock;
}
const subject = (): SubjectReturn => {
	const pingStock = diContainer.get<PingBoundaryStock>(
		pingStitchPoint.stock.ping,
	);

	return { pingStock };
};

describe(`${LIST_ALL_PINGS_METHOD.toUpperCase()}: ${LIST_ALL_PINGS_URL}`, () => {
	afterEach(async () => {
		await FakeServer.clearDatabases();
	});
	afterAll(async () => {
		await FakeServer.stop();
	});

	describe("Given there are multiple pings stored in the database", () => {
		describe("When the client requests the first page with a limit of 2", () => {
			it("Then should return status 200 and a list containing exactly the requested number of pings", async () => {
				const ping1 = new PingSolidBuilder().build();
				const ping2 = new PingSolidBuilder().build();
				const ping3 = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.upsert(ping1);
				await pingStock.upsert(ping2);
				await pingStock.upsert(ping3);

				const response = await FakeServer.request
					.get(LIST_ALL_PINGS_URL)
					.query({ page: 1, limit: 2 })
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.OK);
				expect(response.body.pings).toBeDefined();
				expect(Array.isArray(response.body.pings)).toBeTruthy();
				expect(response.body.pings.length).toBe(2);
			});

			it("Then should map the internal entities to their correct polygon representation structures", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.upsert(ping);

				const response = await FakeServer.request
					.get(LIST_ALL_PINGS_URL)
					.query({ page: 1, limit: 1 })
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.OK);

				const expectedPolygon = ping.toPolygon();
				expect(response.body.pings[0]).toEqual(
					JSON.parse(JSON.stringify(expectedPolygon)),
				);
			});
		});

		describe("When the client requests a specific page that exceeds the total records", () => {
			it("Then should return status 200 and an empty list of pings", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.upsert(ping);

				const response = await FakeServer.request
					.get(LIST_ALL_PINGS_URL)
					.query({ page: 5, limit: 10 })
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.OK);
				expect(response.body.pings).toEqual([]);
			});
		});
	});

	describe("Given the database is completely empty", () => {
		describe("When the client requests all pings", () => {
			it("Then should return status 200 and the pings property as an empty array", async () => {
				const response = await FakeServer.request
					.get(LIST_ALL_PINGS_URL)
					.query({ page: 1, limit: 10 })
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.OK);
				expect(response.body.pings).toEqual([]);
			});
		});
	});

	describe("Given query parameters with invalid types or constraints", () => {
		describe("When the client provides non-numeric values for page and limit", () => {
			it("Then should fall back to internal framework validations and return a boundary error status", async () => {
				const response = await FakeServer.request
					.get(LIST_ALL_PINGS_URL)
					.query({ page: "first-page", limit: "invalid-limit" })
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.BAD_REQUEST);
			});
		});
	});
});
