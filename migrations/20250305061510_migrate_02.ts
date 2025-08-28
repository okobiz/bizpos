import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // return knex.schema
  //   .alterTable("order_items", function (table) {
  //     table.dropColumn("color_id");
  //     table.dropColumn("size_id");
  //   })
  //   .then(() => {
  //     return knex.schema.alterTable("order_items", function (table) {
  //       table
  //         .integer("color_id")
  //         .unsigned()
  //         .references("id")
  //         .inTable("colors")
  //         .onDelete("CASCADE")
  //         .onUpdate("CASCADE");

  //       table
  //         .integer("size_id")
  //         .unsigned()
  //         .references("id")
  //         .inTable("sizes")
  //         .onDelete("CASCADE")
  //         .onUpdate("CASCADE");
  //     });
  //   });
}

export async function down(knex: Knex): Promise<void> {
  // return knex.schema.alterTable("order_items", function (table) {
  //   table.dropColumn("color_id");
  //   table.dropColumn("size_id");
  // });
}
