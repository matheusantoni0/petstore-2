
import {
	FailureBuilder,
	FailureDummy,
	HttpStatusCodePoint,
} from "@atlantjs/arch";
import { FakeWork, ForceResponse, Response } from "@atlantjs/backend";
import { createResponse, MockResponse } from "node-mocks-http";
import { describe, expect, it, vi } from "vitest";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { ListAllPingsForce } from "#/modules/ping/boundary/forces/list-all-pings.force";
import { ListAllPingsWork } from "#/modules/ping/mesh/works/list-all-pings.work";

interface SubjectReturn {
	force: ListAllPingsForce;
	executeSpy: ReturnType<typeof vi.spyOn>;
	onSuccessSpy: ReturnType<typeof vi.spyOn>;
	onFailureSpy: ReturnType<typeof vi.spyOn>;
	pingToPolygonSpy: ReturnType<typeof vi.spyOn>;
	ping: ReturnType<PingSolidBuilder["build"]>;
	res: MockResponse<Response<any, Record<string, any>>>;
	work: FakeWork;
}

const subject = (): SubjectReturn => {
	const res = createResponse();
	const ping = new PingSolidBuilder().build();
	const work = FakeWork.new<ListAllPingsWork>();
	const force = new ListAllPingsForce(work);

	const executeSpy = vi.spyOn(work, "execute");
	const onSuccessSpy = vi.spyOn(force, "onSuccess");
	const onFailureSpy = vi.spyOn(force, "onFailure");
	const pingToPolygonSpy = vi.spyOn(ping, "toPolygon");

	return {
		force,
		executeSpy,
		onSuccessSpy,
		onFailureSpy,
		pingToPolygonSpy,
		ping,
		res,
		work,
	};
};

describe(`${ListAllPingsForce.name}`, () => {
	describe("Given the pings listing is requested", () => {
		describe("When all provided query parameters are valid and data exists", () => {
			it("Then should return status OK (200) and list of mapped polygons", async () => {
				// Arrange
				const page = 1;
				const limit = 10;

				const {
					force,
					executeSpy,
					onSuccessSpy,
					pingToPolygonSpy,
					ping,
					res,
					work,
				} = subject();

				work.withSuccess([ping]);

				// Act
				await force.apply(res, page, limit);

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(page, limit);
				expect(pingToPolygonSpy).toHaveBeenCalledTimes(1);

				expect(onSuccessSpy).toHaveBeenCalledTimes(1);
				expect(onSuccessSpy).toHaveBeenCalledWith(
					res,
					expect.any(ForceResponse),
				);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.OK);
				expect(res._getData()).toEqual({ pings: [ping.toPolygon()] });
			});
		});

		describe("When the downstream work layer returns a domain failure", () => {
			it("Then should forward the unwrapped failure through the onFailure method", async () => {
				// Arrange
				const page = 1;
				const limit = 10;
				const expectedFailure = new FailureBuilder(FailureDummy).build();

				const { force, executeSpy, onFailureSpy, onSuccessSpy, res, work } =
					subject();

				work.withFailure(expectedFailure);

				// Act
				await force.apply(res, page, limit);

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(page, limit);

				expect(onSuccessSpy).not.toHaveBeenCalled();
				expect(onFailureSpy).toHaveBeenCalledTimes(1);
				expect(onFailureSpy).toHaveBeenCalledWith(res, expectedFailure);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.BAD_REQUEST);
			});
		});

		describe("When parameters reach boundary limits like zero or negative values", () => {
			it("Then should transfer responsibility by passing parameters downstream without mutation", async () => {
				// Arrange
				const edgePage = 0;
				const edgeLimit = -5;

				const { force, executeSpy, res, work } = subject();

				work.withSuccess([]);

				// Act
				await force.apply(res, edgePage, edgeLimit);

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(edgePage, edgeLimit);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.OK);
			});
		});

		describe("When the stock returns an empty collection of pings", () => {
			it("Then should map to an empty array of polygons and succeed", async () => {
				// Arrange
				const page = 2;
				const limit = 50;

				const { force, executeSpy, onSuccessSpy, res, work } = subject();

				work.withSuccess([]);

				// Act
				await force.apply(res, page, limit);

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(page, limit);
				expect(onSuccessSpy).toHaveBeenCalledTimes(1);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.OK);
				expect(res._getData()).toEqual({ pings: [] });
			});
		});
	});
});
