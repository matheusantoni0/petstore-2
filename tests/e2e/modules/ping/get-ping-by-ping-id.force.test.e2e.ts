
import { HttpStatusCodePoint, UrlEdge } from "@atlantjs/arch";
import { diContainer, FakeServer } from "@atlantjs/backend";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import {
	GET_PING_BY_PING_ID_METHOD,
	GET_PING_BY_PING_ID_URL,
} from "#/@shared/petstore-2-shared/ping/routes/get-ping-by-ping-id.route";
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

describe(`${GET_PING_BY_PING_ID_METHOD.toUpperCase()}: ${GET_PING_BY_PING_ID_URL}`, () => {
	afterEach(async () => {
		await FakeServer.clearDatabases();
	});

	afterAll(async () => {
		await FakeServer.stop();
	});

	describe("Given a ping exists in the database", () => {
		describe("When the client requests this ping by its valid ID", () => {
			it("Then should return status 200 OK", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(ping);

				const response = await FakeServer.request
					.get(
						new UrlEdge(`http://localhost${GET_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.OK);
			});

			it("Then should return the structural payload mapped correctly to its polygon representation", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(ping);

				const response = await FakeServer.request
					.get(
						new UrlEdge(`http://localhost${GET_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				const expectedPolygon = ping.toPolygon();
				expect(response.body.ping).toEqual(
					JSON.parse(JSON.stringify(expectedPolygon)),
				);
			});
		});
	});

	describe("Given a ping ID does not exist in the database", () => {
		describe("When the client sends a GET request with an unmapped but structurally valid ID", () => {
			it("Then should delegate the failure response through the core framework handler", async () => {
				const nonExistentId = new PingIdEdgeBuilder().build();

				const response = await FakeServer.request
					.get(
						new UrlEdge(`http://localhost${GET_PING_BY_PING_ID_URL}`)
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
			it("Then should block the operation or return a boundary validation status code", async () => {
				const response = await FakeServer.request
					.get(
						new UrlEdge(`http://localhost${GET_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: "invalid-id-format-123",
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
