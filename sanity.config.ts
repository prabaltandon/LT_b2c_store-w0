import { visionTool } from "@sanity/vision"
import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { apiVersion, dataset, projectId } from "./sanity/env"
import { schema } from "./sanity/schemaTypes"
import { structure } from "./sanity/structure"

const studioTitle = dataset === "production" ? "🔴 LagoRithreads (Production)" : "🟢 LagoRithreads (Development)"

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  title: studioTitle,
  schema,
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
})
