import type { SchemaTypeDefinition } from "sanity"
import { productType } from "./product"
import { heroSectionType } from "./heroSection"
import { collectionType } from "./collection"

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [productType, heroSectionType, collectionType],
}
