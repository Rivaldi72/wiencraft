import { relations } from "drizzle-orm";
import { categories, products, users } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  createdProducts: many(products, { relationName: "productCreatedBy" }),
  updatedProducts: many(products, { relationName: "productUpdatedBy" }),
  updatedCategories: many(categories),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  products: many(products),
  updatedByUser: one(users, {
    fields: [categories.updatedBy],
    references: [users.id],
  }),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  createdByUser: one(users, {
    fields: [products.createdBy],
    references: [users.id],
    relationName: "productCreatedBy",
  }),
  updatedByUser: one(users, {
    fields: [products.updatedBy],
    references: [users.id],
    relationName: "productUpdatedBy",
  }),
}));
