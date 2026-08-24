import { DatetimeEdge, FaceSketch, MetadataEdge } from "@atlantjs/arch";
import { Column, DeleteDateColumn, Entity } from "@atlantjs/database";
import { PetColorEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-color.edge";
import { PetIdEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-id.edge";
import { PetNameEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-name.edge";
import { PetSolid } from "#/@shared/petstore-2-shared/pet/objects/pet/pet.solid";
import { PetWeightEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-weight.edge";

@Entity("pets")
export class PetFace extends FaceSketch {
	@Column({ type: "varchar" })
	public id!: string;

	@Column({ type: "varchar" })
	public name!: string;

	@Column({ type: "varchar" })
	public color!: string;

	@Column({ type: "integer" })
	public weight!: number;

	@Column({ type: "varchar" })
	public metadata!: string;

	@Column({ type: "datetime" })
	public createdAt!: string;

	@Column({ type: "datetime" })
	public updatedAt!: string;

	@DeleteDateColumn({ type: "datetime", nullable: true })
	public deletedAt!: string | null;

	public static toFace(entity: PetSolid): PetFace {
		const face = new PetFace();

		face.id = entity.id.toString();
		face.name = entity.name.toString();
		face.color = entity.color.toString();
		face.weight = entity.weight.toNumber();
		face.metadata = entity.metadata.toPolygon().toString();
		face.createdAt = entity.metadata.createdAt.toISOString();
		face.updatedAt = entity.metadata.updatedAt.toISOString();

		return face;
	}

	public toEntity(): PetSolid {
		const id = new PetIdEdge(this.id);
		const metadata = new MetadataEdge(
			new DatetimeEdge(this.createdAt),
			new DatetimeEdge(this.updatedAt),
		);
		const entity = new PetSolid(
			id,
			new PetNameEdge(this.name),
			new PetColorEdge(this.color),
			new PetWeightEdge(this.weight),
			metadata,
		);
		return entity;
	}
}
