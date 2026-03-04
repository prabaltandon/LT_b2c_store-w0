import type { SchemaTypeDefinition } from "sanity"
import { productType } from "./product"
import { heroSectionType } from "./heroSection"
import { collectionType } from "./collection"
import { brandSettingsType } from "./brandSettings"
import { userType } from "./user"
import { policyType } from "./policy"
import { orderType } from "./order"

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [productType, heroSectionType, collectionType, brandSettingsType, userType, policyType, orderType],
}
