import { categories, modifierGroups, priceLists, products } from "@/data/catalog";

export { categories, modifierGroups, priceLists, products };

export const getProduct = (id: string) => products.find((product) => product.id === id);
export const getModifierGroup = (id: string) => modifierGroups.find((group) => group.id === id);
