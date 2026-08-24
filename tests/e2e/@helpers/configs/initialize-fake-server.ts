import "reflect-metadata";
require("ts-node/register/transpile-only");

import path from "node:path";
import { FakeServer } from "@atlantjs/backend";
import { SQLiteDatabaseConfig } from "@tests/e2e/@helpers/configs/databases/sqlite/sqlite-database.config";
import { SQLiteDatabase } from "@tests/e2e/@helpers/configs/databases/sqlite/sqlite-database.helper";
import { addAlias } from "module-alias";
import { configStitchPoint } from "#/configs/stitch/config.stitch-points";

addAlias("#", path.join(__dirname, "..", "..", "..", "..", "src"));
addAlias("@tests", path.join(__dirname, "..", "..", "..", "..", "tests"));

module.exports = FakeServer.start({
	silent: true,
	databases: [
		{
			token: configStitchPoint.database.defaultWrite,
			target: SQLiteDatabase,
			configs: SQLiteDatabaseConfig,
		},
		{
			token: configStitchPoint.database.defaultRead,
			target: SQLiteDatabase,
			configs: SQLiteDatabaseConfig,
		},
	],
});
