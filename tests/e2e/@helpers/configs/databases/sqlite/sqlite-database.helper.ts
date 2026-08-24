import { stitchable } from "@atlantjs/backend";
import { DatabaseSketch } from "@atlantjs/database";

@stitchable()
class SQLiteDatabaseExtended extends DatabaseSketch {}

export const SQLiteDatabase = new SQLiteDatabaseExtended();
