import path from "node:path";
import { DatabaseLiteConfigSketch } from "@atlantjs/database";

export class SQLiteDatabaseConfig extends DatabaseLiteConfigSketch {
	public constructor() {
		super({
			engine: "better-sqlite3",
			outputIn: ":memory:",
			isAutoCreateTablesEnabled: true,
			faceFilePaths: [
				path.join(__dirname, "../../../../../../src/**/*.face.{ts,js}"),
			],
			migrationFilePaths: [
				path.join(
					__dirname,
					"../../../../../../src/configs/databases/**/migrations/**/*.{ts,js}",
				),
			],
		});
	}
}
