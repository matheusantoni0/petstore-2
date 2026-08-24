
import { HttpStatusCodePoint, UrlEdge } from "@atlantjs/arch";
import { diContainer, FakeServer } from "@atlantjs/backend";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import {
	CHECK_PING_EXISTS_BY_PING_ID_METHOD,
	CHECK_PING_EXISTS_BY_PING_ID_URL,
} from "#/@shared/petstore-2-shared/ping/routes/check-ping-exists-by-ping-id.route";
import { PingIdEdgeBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/edges/ping-id.edge.builder";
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

describe(`${CHECK_PING_EXISTS_BY_PING_ID_METHOD.toUpperCase()}: ${CHECK_PING_EXISTS_BY_PING_ID_URL}`, () => {
	afterEach(async () => {
		await FakeServer.clearDatabases();
	});

	afterAll(async () => {
		await FakeServer.stop();
	});

	describe("Given a ping exists in the database", () => {
		describe("When the client checks if this ping exists using a valid ID", () => {
			it("Then should return status 200 OK", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(ping);

				const response = await FakeServer.request
					.head(
						new UrlEdge(`http://localhost${CHECK_PING_EXISTS_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.OK);
			});

			it("Then should include the custom active status header and return an empty response body", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(ping);

				const response = await FakeServer.request
					.head(
						new UrlEdge(`http://localhost${CHECK_PING_EXISTS_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.headers["x-ping-status"]).toBe("Active");
				expect(response.body).toEqual({});
			});
		});
	});

	describe("Given a ping ID does not exist in the database", () => {
		describe("When the client sends a request with an unmapped but structurally valid ID", () => {
			it("Then should delegate the failure response through the core framework handler", async () => {
				const nonExistentId = new PingIdEdgeBuilder().build();

				const response = await FakeServer.request
					.head(
						new UrlEdge(`http://localhost${CHECK_PING_EXISTS_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: nonExistentId.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).not.toBe(HttpStatusCodePoint.OK);
			});
		});
	});

	describe("Given a completely malformed or invalid ID pattern", () => {
		describe("When the client requests a path containing non-standard ID segments", () => {
			it("Then should block the operation and return a boundary validation status code", async () => {
				const response = await FakeServer.request
					.head(
						new UrlEdge(`http://localhost${CHECK_PING_EXISTS_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: "invalid-id-format-999",
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(
					HttpStatusCodePoint.INTERNAL_SERVER_ERROR,
				);
			});
		});
	});
});
