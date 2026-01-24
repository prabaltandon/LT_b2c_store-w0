const sanityClient = require("@sanity/client").default;

const client = sanityClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

async function createBrandSettings() {
  try {
    // Check if brandSettings document already exists
    const existing = await client.fetch('*[_type == "brandSettings"][0]');

    if (existing) {
      console.log("Brand settings already exists:", existing._id);
      return;
    }

    // Create new brandSettings document
    const doc = {
      _type: "brandSettings",
      brandName: "Lagorithreads",
      downtime: {
        isEnabled: true,
        downtimeDescription: [
          {
            _type: "block",
            _key: "coming-soon-text",
            style: "normal",
            markDefs: [],
            children: [
              {
                _type: "span",
                _key: "span1",
                text: "We're currently updating our site. Follow us on Instagram for updates!",
                marks: [],
              },
            ],
          },
        ],
      },
    };

    const created = await client.create(doc);
    console.log("Brand settings created:", created._id);
    console.log("Downtime mode is ENABLED - coming-soon page should now show");
  } catch (error) {
    console.error("Error creating brand settings:", error);
    process.exit(1);
  }
}

createBrandSettings();
