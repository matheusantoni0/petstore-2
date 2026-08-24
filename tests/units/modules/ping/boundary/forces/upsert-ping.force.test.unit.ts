
import {
	FailureBuilder,
	FailureDummy,
	HttpStatusCodePoint,
} from "@atlantjs/arch";
import { FakeWork, ForceResponse, Response } from "@atlantjs/backend";
import { createResponse, MockResponse } from "node-mocks-http";
import { describe, expect, it, vi } from "vitest";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { UpsertPingForce } from "#/modules/ping/boundary/forces/upsert-ping.force";
import { UpsertPingWork } from "#/modules/ping/mesh/works/upsert-ping.work";

interface SubjectReturn {
	force: UpsertPingForce;
	executeSpy: ReturnType<typeof vi.spyOn>;
	onSuccessSpy: ReturnType<typeof vi.spyOn>;
	onFailureSpy: ReturnType<typeof vi.spyOn>;
	res: MockResponse<Response<any, Record<string, any>>>;
	work: FakeWork;
}

const subject = (): SubjectReturn => {
	const res = createResponse();
	const work = FakeWork.new<UpsertPingWork>();
	const force = new UpsertPingForce(work);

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

describe(`${UpsertPingForce.name}`, () => {
	describe("Given a ping upsert is requested", () => {
		describe("When the downstream work layer processes the operation successfully", () => {
			it("Then should return status CREATED (201)", async () => {
				// Arrange
				const { force, executeSpy, onSuccessSpy, res, work } = subject();

				work.withSuccess(undefined);

				// Act
				await force.apply(res);

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(expect.any(PingSolid));

				expect(onSuccessSpy).toHaveBeenCalledTimes(1);
				expect(onSuccessSpy).toHaveBeenCalledWith(
					res,
					expect.any(ForceResponse),
				);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.CREATED);
			});
		});

		describe("When the downstream work layer returns a domain failure", () => {
			it("Then should forward the unwrapped failure through the onFailure method", async () => {
				// Arrange
				const expectedFailure = new FailureBuilder(FailureDummy).build();

				const { force, executeSpy, onFailureSpy, onSuccessSpy, res, work } =
					subject();

				work.withFailure(expectedFailure);

				// Act
				await force.apply(res);

				// Assert
				expect(executeSpy).toHaveBeenCalledTimes(1);
				expect(executeSpy).toHaveBeenCalledWith(expect.any(PingSolid));

				expect(onSuccessSpy).not.toHaveBeenCalled();
				expect(onFailureSpy).toHaveBeenCalledTimes(1);
				expect(onFailureSpy).toHaveBeenCalledWith(res, expectedFailure);
				expect(res._getStatusCode()).toBe(HttpStatusCodePoint.BAD_REQUEST);
			});
		});
	});
});
