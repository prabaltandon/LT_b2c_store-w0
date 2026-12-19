import { ProductDetailPageView } from "@/components/product-detail-page"

interface ProductPageProps {
  params: Promise<{
    productSlug: string
  }>
}

export default async function KidsProductPage({ params }: ProductPageProps) {
  const { productSlug } = await params
  return <ProductDetailPageView gender="kids" genderLabel="Kids" productSlug={productSlug} />
}
