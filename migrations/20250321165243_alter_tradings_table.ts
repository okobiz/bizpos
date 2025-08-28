import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Step 1: Drop Foreign Key Constraint
  //   await knex.schema.alterTable("trading_items", function (table) {
  //     table.dropForeign(["tradingId"]);
  //   });
  //   // Step 2: Alter 'id' Column in 'tradings' to AUTO_INCREMENT
  //   await knex.schema.alterTable("tradings", function (table) {
  //     table.bigIncrements("id").alter();
  //   });
  //   // Step 3: Re-add Foreign Key Constraint
  //   await knex.schema.alterTable("trading_items", function (table) {
  //     table
  //       .integer("tradingId")
  //       .unsigned()
  //       .references("id")
  //       .inTable("tradings")
  //       .onDelete("CASCADE");
  //   });
}

export async function down(knex: Knex): Promise<void> {
  // Reverse the changes if needed
  //   await knex.schema.alterTable("trading_items", function (table) {
  //     table.dropForeign(["tradingId"]);
  //   });
  //   await knex.schema.alterTable("tradings", function (table) {
  //     table.bigInteger("id").alter().unsigned().notNullable().primary();
  //   });
  //   await knex.schema.alterTable("trading_items", function (table) {
  //     table
  //       .integer("tradingId")
  //       .unsigned()
  //       .references("id")
  //       .inTable("tradings")
  //       .onDelete("CASCADE");
  //   });
}
