import { ProductDetailPageView } from "@/components/product-detail-page"

interface ProductPageProps {
  params: Promise<{
    productSlug: string
  }>
}

export default async function MenProductPage({ params }: ProductPageProps) {
  const { productSlug } = await params
  return <ProductDetailPageView gender="men" genderLabel="Men" productSlug={productSlug} />
}
