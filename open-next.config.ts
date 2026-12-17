import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
	// For R2 incremental cache, uncomment the import above and line below, plus r2_buckets in wrangler.jsonc
	// incrementalCache: r2IncrementalCache,
});
