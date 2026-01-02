import type { SchemaTypeDefinition } from "sanity"
import { productType } from "./product"
import { heroSectionType } from "./heroSection"
import { collectionType } from "./collection"
import { brandSettingsType } from "./brandSettings"

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [productType, heroSectionType, collectionType, brandSettingsType],
}
