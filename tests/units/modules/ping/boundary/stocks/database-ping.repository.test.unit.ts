
import { FailureBuilder, FailureDummy } from "@atlantjs/arch";
import { DatabaseSketch } from "@atlantjs/database";
import { describe, expect, it, Mocked, vi } from "vitest";
import { PingFace } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.face";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { PingIdEdgeBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/edges/ping-id.edge.builder";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { PingBoundaryStock } from "#/modules/ping/boundary/stocks/ping.boundary-stock";

interface SubjectReturn {
	pingStock: PingBoundaryStock;
	databaseMock: Mocked<DatabaseSketch>;
	ping: PingSolid;
}

const subject = (): SubjectReturn => {
	const ping = new PingSolidBuilder().build();

	const databaseMock = {
		create: vi.fn(),
		update: vi.fn(),
		read: vi.fn(),
		delete: vi.fn(),
	} as unknown as Mocked<DatabaseSketch>;

	const pingStock = new PingBoundaryStock(databaseMock, databaseMock);

	return {
		pingStock,
		databaseMock,
		ping,
	};
};

describe(`${PingBoundaryStock.name}`, () => {
	describe("Given an upsert operation is requested", () => {
		describe("When the database writes the entity successfully", () => {
			it("Then should return a success wrapper", async () => {
				// Arrange
				const { pingStock, databaseMock, ping } = subject();
				databaseMock.create.mockResolvedValue({
					hasFailure: () => false,
					unwrap: () => undefined,
				} as any);

				// Act
				const result = await pingStock.upsert(ping);

				// Assert
				expect(databaseMock.create).toHaveBeenCalledTimes(1);
				expect(databaseMock.create).toHaveBeenCalledWith([
					{ face: PingFace, entity: ping },
				]);
				expect(result.hasFailure()).toBe(false);
			});
		});

		describe("When the database fails to write the record", () => {
			it("Then should catch and forward the failure wrapper", async () => {
				// Arrange
				const { pingStock, databaseMock, ping } = subject();
				const expectedFailure = new FailureBuilder(FailureDummy).build();
				databaseMock.create.mockResolvedValue({
					hasFailure: () => true,
					unwrapFail: () => expectedFailure,
				} as any);

				// Act
				const result = await pingStock.upsert(ping);

				// Assert
				expect(result.hasFailure()).toBe(true);
				expect(result.unwrapFail()).toBe(expectedFailure);
			});
		});
	});

	describe("Given a list all operations is requested", () => {
		describe("When the database returns faces successfully", () => {
			it("Then should map faces to entities and return a success wrapper", async () => {
				// Arrange
				const page = 1;
				const limit = 10;
				const { pingStock, databaseMock, ping } = subject();

				const faceMock = { toEntity: vi.fn().mockReturnValue(ping) };
				const unpackMock = { unpack: vi.fn().mockReturnValue([faceMock]) };

				databaseMock.read.mockResolvedValue({
					hasFailure: () => false,
					unwrap: () => unpackMock,
				} as any);

				// Act
				const result = await pingStock.listAll(page, limit);

				// Assert
				expect(databaseMock.read).toHaveBeenCalledTimes(1);
				expect(databaseMock.read).toHaveBeenCalledWith(PingFace, {
					pagination: { pageSize: limit, page: page },
				});
				expect(faceMock.toEntity).toHaveBeenCalledTimes(1);
				expect(result.hasFailure()).toBe(false);
				expect(result.unwrap()).toEqual([ping]);
			});
		});

		describe("When the database fails to read the collection", () => {
			it("Then should catch and forward the failure wrapper", async () => {
				// Arrange
				const { pingStock, databaseMock } = subject();
				const expectedFailure = new FailureBuilder(FailureDummy).build();
				databaseMock.read.mockResolvedValue({
					hasFailure: () => true,
					unwrapFail: () => expectedFailure,
				} as any);

				// Act
				const result = await pingStock.listAll(1, 10);

				// Assert
				expect(result.hasFailure()).toBe(true);
				expect(result.unwrapFail()).toBe(expectedFailure);
			});
		});
	});

	describe("Given a deletion operation is requested by ID", () => {
		describe("When the database deletes the record successfully", () => {
			it("Then should return a success wrapper", async () => {
				// Arrange
				const { pingStock, databaseMock, ping } = subject();
				databaseMock.delete.mockResolvedValue({
					hasFailure: () => false,
					unwrap: () => undefined,
				} as any);

				// Act
				const result = await pingStock.deletePingByPingId(ping.id);

				// Assert
				expect(databaseMock.delete).toHaveBeenCalledTimes(1);
				expect(databaseMock.delete).toHaveBeenCalledWith(PingFace, {
					id: ping.id.toString(),
				});
				expect(result.hasFailure()).toBe(false);
			});
		});

		describe("When the database fails to delete the record", () => {
			it("Then should catch and forward the failure wrapper", async () => {
				// Arrange
				const { pingStock, databaseMock } = subject();
				const pingId = new PingIdEdgeBuilder().build();
				const expectedFailure = new FailureBuilder(FailureDummy).build();
				databaseMock.delete.mockResolvedValue({
					hasFailure: () => true,
					unwrapFail: () => expectedFailure,
				} as any);

				// Act
				const result = await pingStock.deletePingByPingId(pingId);

				// Assert
				expect(result.hasFailure()).toBe(true);
				expect(result.unwrapFail()).toBe(expectedFailure);
			});
		});
	});

	describe("Given a single ping retrieval is requested by ID", () => {
		describe("When the database locates the record successfully", () => {
			it("Then should extract the face, convert to entity and return success", async () => {
				// Arrange
				const { pingStock, databaseMock, ping } = subject();
				const pingId = ping.id;

				const faceMock = { toEntity: vi.fn().mockReturnValue(ping) };
				const unpackMock = { unpack: vi.fn().mockReturnValue([faceMock]) };

				databaseMock.read.mockResolvedValue({
					hasFailure: () => false,
					unwrap: () => unpackMock,
				} as any);

				// Act
				const result = await pingStock.getPingByPingId(pingId);

				// Assert
				expect(databaseMock.read).toHaveBeenCalledTimes(1);
				expect(databaseMock.read).toHaveBeenCalledWith(PingFace, {
					condition: { id: ping.id.toString() },
				});
				expect(faceMock.toEntity).toHaveBeenCalledTimes(1);
				expect(result.hasFailure()).toBe(false);
				expect(result.unwrap()).toBe(ping);
			});
		});

		describe("When the database fails to find the record", () => {
			it("Then should catch and forward the failure wrapper", async () => {
				// Arrange
				const { pingStock, databaseMock } = subject();
				const pingId = new PingIdEdgeBuilder().build();
				const expectedFailure = new FailureBuilder(FailureDummy).build();
				databaseMock.read.mockResolvedValue({
					hasFailure: () => true,
					unwrapFail: () => expectedFailure,
				} as any);

				// Act
				const result = await pingStock.getPingByPingId(pingId);

				// Assert
				expect(result.hasFailure()).toBe(true);
				expect(result.unwrapFail()).toBe(expectedFailure);
			});
		});
	});
});
