
import { HttpStatusCodePoint } from "@atlantjs/arch";
import { diContainer, FakeServer } from "@atlantjs/backend";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import {
	UPSERT_PING_METHOD,
	UPSERT_PING_URL,
} from "#/@shared/petstore-2-shared/ping/routes/upsert-ping.route";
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

describe(`${UPSERT_PING_METHOD.toUpperCase()}: ${UPSERT_PING_URL}`, () => {
	afterEach(async () => {
		await FakeServer.clearDatabases();
	});

	afterAll(async () => {
		await FakeServer.stop();
	});

	describe("Given the system is ready to process new pings", () => {
		describe("When the client sends a POST request to upsert a ping without any payload", () => {
			it("Then should return status 201 indicating the resource was processed successfully", async () => {
				const response = await FakeServer.request.post(UPSERT_PING_URL).send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.CREATED);
			});

			it("Then should persist a new ping record directly into the database as a side effect", async () => {
				const { pingStock } = subject();

				const initialPings = await pingStock.listAll(1, 10);
				expect(initialPings.unwrap()).toEqual([]);

				const response = await FakeServer.request.post(UPSERT_PING_URL).send();

				expect(response.statusCode).toBe(HttpStatusCodePoint.CREATED);

				const persistedPings = await pingStock.listAll(1, 10);
				expect(persistedPings.hasSuccess()).toBeTruthy();
				expect(persistedPings.unwrap().length).toBe(1);
			});
		});

		describe("When the client sends a POST request providing redundant payload or unexpected parameters", () => {
			it("Then should safely ignore the external body and successfully create the internal record", async () => {
				const { pingStock } = subject();

				const response = await FakeServer.request.post(UPSERT_PING_URL).send({
					unexpectedProperty: "should-be-ignored",
					id: "malicious-id",
				});

				expect(response.statusCode).toBe(HttpStatusCodePoint.CREATED);

				const persistedPings = await pingStock.listAll(1, 10);
				const createdPing = persistedPings.unwrap()[0];

				expect(createdPing.id.toString()).not.toBe("malicious-id");
			});
		});
	});
});
