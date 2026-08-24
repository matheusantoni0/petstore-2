import { IsNumber, IsString, IsUv, MetadataUv, UvSketch } from "@atlantjs/arch";
import { PetColorEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-color.edge";
import { PetIdEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-id.edge";
import { PetNameEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-name.edge";
import { PetWeightEdge } from "#/@shared/petstore-2-shared/pet/objects/pet/edges/pet-weight.edge";
import { PetSolid } from "#/@shared/petstore-2-shared/pet/objects/pet/pet.solid";

export class PetUv extends UvSketch {
	@IsString()
	public id!: string;

	@IsString()
	public name!: string;

	@IsString()
	public color!: string;

	@IsNumber()
	public weight!: number;

	@IsUv(() => MetadataUv)
	public metadata!: MetadataUv;

	public toEntity(): PetSolid {
		const id = new PetIdEdge(this.id);
		const metadata = this.metadata.toEntity();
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
