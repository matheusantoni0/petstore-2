import { MetadataEdge, SolidSketch } from "@atlantjs/arch";
import { PetColorEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-color.edge";
import { PetIdEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-id.edge";
import { PetNameEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-name.edge";
import { PetWeightEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-weight.edge";
import { PetFace } from "#/@shared/petstore-2-shared/pet/objects/pet/pet.face";
import { PetPolygon } from "#/@shared/petstore-2-shared/pet/objects/pet/pet.polygon";

export class PetSolid extends SolidSketch {
	public constructor(
		protected _id: PetIdEdge,
		protected _name: PetNameEdge,
		protected _color: PetColorEdge,
		protected _weight: PetWeightEdge,
		protected _metadata: MetadataEdge,
	) {
		super(_id, _metadata);
	}

	public get id(): PetIdEdge {
		return this._id;
	}

	public get name(): PetNameEdge {
		return this._name;
	}

	public get color(): PetColorEdge {
		return this._color;
	}

	public get weight(): PetWeightEdge {
		return this._weight;
	}

	public get metadata(): MetadataEdge {
		return this._metadata;
	}

	public toFace(): PetFace {
		return PetFace.toFace(this);
	}

	public toPolygon(): PetPolygon {
		return {
			id: this._id.toString(),
			name: this._name.toString().toString(),
			color: this._color.toString().toString(),
			weight: this._weight.toNumber(),
			metadata: this._metadata.toPolygon(),
		};
	}
}
