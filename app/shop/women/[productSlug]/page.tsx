import { ProductDetailPageView } from "@/components/product-detail-page"

interface ProductPageProps {
  params: Promise<{
    productSlug: string
  }>
}

export default async function WomenProductPage({ params }: ProductPageProps) {
  const { productSlug } = await params
  return <ProductDetailPageView gender="women" genderLabel="Women" productSlug={productSlug} />
}
