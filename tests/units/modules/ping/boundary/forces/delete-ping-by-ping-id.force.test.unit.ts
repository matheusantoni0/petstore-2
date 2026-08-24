
import {
	FailureBuilder,
	FailureDummy,
	HttpStatusCodePoint,
} from "@atlantjs/arch";
import { FakeWork, ForceResponse, Response } from "@atlantjs/backend";
import { createResponse, MockResponse } from "node-mocks-http";
import { describe, expect, it, vi } from "vitest";
import { PingIdEdge } from "#/@shared/petstore-2-shared/ping/objects/ping/edges/ping-id.edge";
import { DeletePingByPingIdForce } from "#/modules/ping/boundary/forces/delete-ping-by-ping-id.force";
import { DeletePingByPingIdWork } from "#/modules/ping/mesh/works/delete-ping-by-ping-id.work";

interface SubjectReturn {
	force: DeletePingByPingIdForce;
	executeSpy: ReturnType<typeof vi.spyOn>;
	onSuccessSpy: ReturnType<typeof vi.spyOn>;
	onFailureSpy: ReturnType<typeof vi.spyOn>;
	res: MockResponse<Response<any, Record<string, any>>>;
	work: FakeWork;
}

const subject = (): SubjectReturn => {
	const res = createResponse();
	const work = FakeWork.new<DeletePingByPingIdWork>();
	const force = new DeletePingByPingIdForce(work);

	const executeSpy = vi.spyOn(work, "execute");
	const onSuccessSpy = vi.spyOn(force as any, "onSuccess");
	const onFailureSpy = vi.spyOn(force as any, "onFailure");

	return {
		force,
		executeSpy,
		onSuccessSpy,
		onFailureSpy,
		res,
		work,
	};
};

describe(`${DeletePingByPingIdForce.name}`, () => {
	describe("Given a ping deletion is requested by its ID", () => {
		describe("When the downstream work layer processes the deletion successfully", () => {
			it("Then should return status NO_CONTENT (204)", async () => {
				// Arrange
				const targetPingId = "01H7X1N9Y1X8D1S8Q7S8K2M1A2";

				const { force, executeSpy, onSuccessSpy, res, work } = subject();

				work.withSuccess(undefined);

				// Act
				await force.apply(res, targetPingId);

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(expect.any(PingIdEdge));
				expect(onSuccessSpy).toHaveBeenCalledTimes(1);
				expect(onSuccessSpy).toHaveBeenCalledWith(
					res,
					expect.any(ForceResponse),
				);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.NO_CONTENT);
			});
		});

		describe("When the downstream work layer returns a domain failure", () => {
			it("Then should forward the unwrapped failure through the onFailure method", async () => {
				// Arrange
				const targetPingId = "01H7X1N9Y1X8D1S8Q7S8K2M1A3";
				const expectedFailure = new FailureBuilder(FailureDummy).build();

				const { force, executeSpy, onFailureSpy, onSuccessSpy, res, work } =
					subject();

				work.withFailure(expectedFailure);

				// Act
				try {
					await force.apply(res, targetPingId);
				} catch (_error) {}

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(expect.any(PingIdEdge)).toBeDefined();

				expect(onSuccessSpy).not.toHaveBeenCalled();
				expect(onFailureSpy).toHaveBeenCalledTimes(1);
				expect(onFailureSpy).toHaveBeenCalledWith(
					res,
					expectedFailure,
					HttpStatusCodePoint.NO_CONTENT,
				);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.NO_CONTENT);
			});
		});
	});
});
