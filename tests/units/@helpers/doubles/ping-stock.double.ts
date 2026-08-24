
import {
	Failure,
	FailureSketch,
	FailureBuilder,
	FailureDummy,
	Return,
	Success,
} from "@atlantjs/arch";
import { PingIdEdge } from "#/@shared/petstore-2-shared/ping/objects/ping/edges/ping-id.edge";
import { PingSolid } from "#/@shared/petstore-2-shared/ping/objects/ping/ping.solid";
import { PingMeshStock } from "#/modules/ping/mesh/stocks/ping.mesh-stock";

export class PingMeshStockDouble implements PingMeshStock {
	private registries: PingSolid[] = [];

	public async upsert(
		ping: PingSolid,
	): Promise<Return<undefined, FailureSketch>> {
		if (this.registries.some((registry) => registry.id === ping.id)) {
			return Failure(new FailureBuilder(FailureDummy).build());
		}

		this.registries.push(ping);
		return Success();
	}

	public async listAll(
		_page: number,
		_limit: number,
	): Promise<Return<PingSolid[], FailureSketch>> {
		if (this.registries.length === 0) {
			return Failure(new FailureBuilder(FailureDummy).build());
		}
		return Success(this.registries);
	}

	public async deletePingByPingId(
		pingId: PingIdEdge,
	): Promise<Return<undefined, FailureSketch>> {
		const index = this.registries.findIndex(
			(registry) => registry.id.toString() === pingId.toString(),
		);

		if (index === -1) {
			return Failure(new FailureBuilder(FailureDummy).build());
		}

		this.registries.splice(index, 1);
		return Success();
	}

	public async getPingByPingId(
		pingId: PingIdEdge,
	): Promise<Return<PingSolid, FailureSketch>> {
		const pingFounded = this.registries.find(
			(registry) => registry.id.toString() === pingId.toString(),
		);

		if (!pingFounded) {
			return Failure(new FailureBuilder(FailureDummy).build());
		}

		return Success(pingFounded);
	}
}
