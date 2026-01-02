export const brandSettingsType = {
  name: "brandSettings",
  title: "Brand Settings",
  type: "document",
  fields: [
    {
      name: "brandName",
      title: "Brand Name",
      type: "string",
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: "brandLogo",
      title: "Brand Logo",
      type: "image",
      options: {
        hotspot: true,
      },
      description: "Upload the brand logo/icon for the navbar",
    },
    {
      name: "brandDescription",
      title: "Brand Description",
      type: "string",
      description: "Brief description of your brand",
    },
  ],
}
