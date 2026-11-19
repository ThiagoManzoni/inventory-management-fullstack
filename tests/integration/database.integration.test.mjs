import { test, expect, afterAll } from "vitest"

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pool = require("../../src/config/database.js");


test("Current data base" , async () => {
    const response = await pool.query("SELECT current_database()")

    expect(response.rows[0].current_database).toBe("inventory_management_test_db")

})

afterAll(async () => {
    await pool.end();
});