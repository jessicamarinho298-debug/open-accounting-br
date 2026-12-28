import { sqliteTable, integer, text, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export const orcamentos = sqliteTable("orcamentos", {
  id: integer("id").primaryKey({autoIncrement:true}),
  dono: text("dono").notNull(),
  pedido: text("pedido").notNull(),
  criado: text("criado").notNull(),
  dados: text("dados").notNull(),
}, t=>[
  uniqueIndex("orcamentos_pedido").on(t.dono,t.pedido),
  index("orcamentos_conta").on(t.dono,t.id)
]);
