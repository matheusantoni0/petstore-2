
import {
	FailureBuilder,
	FailureDummy,
	HttpStatusCodePoint,
} from "@atlantjs/arch";
import { FakeWork, ForceResponse, Response } from "@atlantjs/backend";
import { createResponse, MockResponse } from "node-mocks-http";
import { describe, expect, it, vi } from "vitest";
import { PingIdEdge } from "#/@shared/petstore-2-shared/ping/objects/ping/edges/ping-id.edge";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { PingIdEdgeBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/edges/ping-id.edge.builder";
import { PingSolidBuilder } from "#/@shared/petstore-2-shared/ping/tests/@helpers/builders/objects/ping-solid.dummy.builder";
import { CheckPingExistsByPingIdForce } from "#/modules/ping/boundary/forces/check-ping-exists-by-ping-id.force";
import { GetPingByPingIdWork } from "#/modules/ping/mesh/works/get-ping-by-ping-id.work";


interface SubjectReturn {
	force: CheckPingExistsByPingIdForce;
	executeSpy: ReturnType<typeof vi.spyOn>;
	onSuccessSpy: ReturnType<typeof vi.spyOn>;
	onFailureSpy: ReturnType<typeof vi.spyOn>;
	setHeaderSpy: ReturnType<typeof vi.spyOn>;
	ping: PingSolid;
	res: MockResponse<Response<any, Record<string, any>>>;
	work: FakeWork;
}

const subject = (): SubjectReturn => {
	const res = createResponse();
	const ping = new PingSolidBuilder().build();
	const work = FakeWork.new<GetPingByPingIdWork>();
	const force = new CheckPingExistsByPingIdForce(work);

	const executeSpy = vi.spyOn(work, "execute");
	const onSuccessSpy = vi.spyOn(force as any, "onSuccess");
	const onFailureSpy = vi.spyOn(force as any, "onFailure");
	const setHeaderSpy = vi.spyOn(res, "setHeader");

	return {
		force,
		executeSpy,
		onSuccessSpy,
		onFailureSpy,
		setHeaderSpy,
		ping,
		res,
		work,
	};
};

describe(`${CheckPingExistsByPingIdForce.name}`, () => {
	describe("Given a ping existence check is requested by its ID", () => {
		describe("When the downstream work layer confirms the record exists", () => {
			it("Then should return status OK (200) and set custom validation header", async () => {
				// Arrange
				const {
					force,
					executeSpy,
					onSuccessSpy,
					setHeaderSpy,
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

				expect(setHeaderSpy).toHaveBeenCalledTimes(1);
				expect(setHeaderSpy).toHaveBeenCalledWith("X-Ping-Status", "Active");
				expect(res.getHeader("X-Ping-Status")).toBe("Active");

				expect(onSuccessSpy).toHaveBeenCalledTimes(1);
				expect(onSuccessSpy).toHaveBeenCalledWith(
					res,
					expect.any(ForceResponse),
				);

				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.OK);
				expect(res._getData()).toBe("");
			});
		});

		describe("When the downstream work layer returns a domain failure", () => {
			it("Then should forward the unwrapped failure through the onFailure method", async () => {
				// Arrange
				const targetPingId = new PingIdEdgeBuilder().build();
				const expectedFailure = new FailureBuilder(FailureDummy).build();

				const {
					force,
					executeSpy,
					onFailureSpy,
					onSuccessSpy,
					setHeaderSpy,
					res,
					work,
				} = subject();

				work.withFailure(expectedFailure);

				// Act
				await force.apply(res, targetPingId.toString());

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(expect.any(PingIdEdge));

				expect(setHeaderSpy).not.toHaveBeenCalled();
				expect(onSuccessSpy).not.toHaveBeenCalled();
				expect(onFailureSpy).toHaveBeenCalledTimes(1);
				expect(onFailureSpy).toHaveBeenCalledWith(res, expectedFailure);

				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.BAD_REQUEST);
			});
		});
	});
});
