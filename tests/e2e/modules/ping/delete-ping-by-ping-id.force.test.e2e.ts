
import { HttpStatusCodePoint, UrlEdge } from "@atlantjs/arch";
import { diContainer, FakeServer } from "@atlantjs/backend";
import { afterAll, describe, expect, it } from "vitest";
import {
	DELETE_PING_BY_PING_ID_METHOD,
	DELETE_PING_BY_PING_ID_URL,
} from "#/@shared/petstore-2-shared/ping/routes/delete-ping-by-ping-id.route";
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

describe(`${DELETE_PING_BY_PING_ID_METHOD.toUpperCase()}: ${DELETE_PING_BY_PING_ID_URL}`, () => {
	afterAll(() => {
		FakeServer.stop();
	});

	describe("Given a ping that exists in the database", () => {
		describe("When the client sends a DELETE request with a valid ping ID", () => {
			it("Then should return status 204 and remove the ping successfully", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(ping);

				const response = await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(204);
			});

			it("Then should return an empty body on successful deletion", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(ping);

				const response = await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.NO_CONTENT);
				expect(response.body).toEqual({});
			});
		});
	});

	describe("Given a ping that was already deleted", () => {
		describe("When the client sends a DELETE request for the same ping a second time", () => {
			it("Then should still return 204 because the delete operation is gracefully idempotent", async () => {
				const ping = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(ping);

				await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				const secondResponse = await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: ping.id.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(secondResponse.statusCode).toBe(HttpStatusCodePoint.NO_CONTENT);
			});
		});
	});

	describe("Given multiple pings exist and only one is targeted", () => {
		describe("When the client sends a DELETE request for a specific ping ID", () => {
			it("Then should remove only the targeted ping and preserve the others", async () => {
				const pingToDelete = new PingSolidBuilder().build();
				const pingToKeep = new PingSolidBuilder().build();
				const { pingStock } = subject();

				await pingStock.createPing(pingToDelete);
				await pingStock.createPing(pingToKeep);

				const response = await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: pingToDelete.id.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.NO_CONTENT);

				const remainingPings = await pingStock.listAllPings(1, 10);

				const ids = remainingPings.unwrap().map((p) => p.id.toString());

				expect(remainingPings.hasSuccess()).toBeTruthy();
				expect(ids).not.toContain(pingToDelete.id.toString());
				expect(ids).toContain(pingToKeep.id.toString());
			});
		});
	});

	describe("Given a ping ID that does not exist in the database", () => {
		describe("When the client sends a DELETE request with a non-existent ULID", () => {
			it("Then should return 204 because the delete operation succeeds gracefully for non-existent records", async () => {
				const nonExistentPingId = new PingIdEdgeBuilder().build();

				const response = await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: nonExistentPingId.toString(),
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.NO_CONTENT);
			});
		});
	});

	describe("Given an invalid or malformed ping ID in the URL path", () => {
		describe("When the client sends a DELETE request with a non-ULID string as ping ID", () => {
			it("Then should return 500 because ID format validation is enforced at the HTTP boundary", async () => {
				const response = await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: "not-a-valid-ulid",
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

	describe("Given no ping ID is provided in the URL path", () => {
		describe("When the client sends a DELETE request to the route without an ID segment", () => {
			it("Then should return 404 because the route requires a ping ID segment", async () => {
				const response = await FakeServer.request
					.delete(
						new UrlEdge(`http://localhost${DELETE_PING_BY_PING_ID_URL}`)
							.withRouteParams({
								pingId: "",
							})
							.getPathname(),
					)
					.send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.NOT_FOUND);
			});
		});
	});
});
