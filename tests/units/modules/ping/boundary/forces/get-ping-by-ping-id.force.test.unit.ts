
import {
	FailureBuilder,
	FailureDummy,
	HttpStatusCodePoint,
} from "@atlantjs/arch";
import { FakeWork, ForceResponse, Response } from "@atlantjs/backend";
import { createResponse, MockResponse } from "node-mocks-http";
import { describe, expect, it, vi } from "vitest";
import { PingIdEdge } from "#/@shared/petstore-2-shared/ping/objects/ping/edges/ping-id.edge";
import { PingIdEdgeBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/edges/ping-id.edge.builder";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { GetPingByPingIdForce } from "#/modules/ping/boundary/forces/get-ping-by-ping-id.force";
import { GetPingByPingIdWork } from "#/modules/ping/mesh/works/get-ping-by-ping-id.work";

interface SubjectReturn {
	force: GetPingByPingIdForce;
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
	const work = FakeWork.new<GetPingByPingIdWork>();
	const force = new GetPingByPingIdForce(work);

	const executeSpy = vi.spyOn(work, "execute");
	const onSuccessSpy = vi.spyOn(force as any, "onSuccess");
	const onFailureSpy = vi.spyOn(force as any, "onFailure");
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

describe(`${GetPingByPingIdForce.name}`, () => {
	describe("Given a ping retrieval is requested by its ID", () => {
		describe("When the downstream work layer finds the corresponding entity", () => {
			it("Then should return status OK (200) and the mapped polygon data", async () => {
				// Arrange
				const {
					force,
					executeSpy,
					onSuccessSpy,
					pingToPolygonSpy,
					ping,
					res,
					work,
				} = subject();

				const targetPingId = ping.id;

				work.withSuccess(ping);

				// Act
				await force.apply(res, targetPingId.toString());

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(expect.any(PingIdEdge));
				expect(pingToPolygonSpy).toHaveBeenCalledTimes(1);
				expect(onSuccessSpy).toHaveBeenCalledTimes(1);
				expect(onSuccessSpy).toHaveBeenCalledWith(
					res,
					expect.any(ForceResponse),
				);

				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.OK);
				expect(res._getData()).toEqual({ ping: ping.toPolygon() });
			});
		});

		describe("When the downstream work layer returns a domain failure", () => {
			it("Then should forward the unwrapped failure through the onFailure method", async () => {
				// Arrange
				const targetPingId = new PingIdEdgeBuilder().build();
				const expectedFailure = new FailureBuilder(FailureDummy).build();

				const { force, executeSpy, onFailureSpy, onSuccessSpy, res, work } =
					subject();

				work.withFailure(expectedFailure);

				// Act
				await force.apply(res, targetPingId.toString());

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(expect.any(PingIdEdge));

				expect(onSuccessSpy).not.toHaveBeenCalled();
				expect(onFailureSpy).toHaveBeenCalledTimes(1);
				expect(onFailureSpy).toHaveBeenCalledWith(res, expectedFailure);

				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.BAD_REQUEST);
			});
		});
	});
});
