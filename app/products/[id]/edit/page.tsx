import { EmptyState } from "@/components/app-components";
import { ProductEditor } from "@/components/catalog-components";
import { ManagementLayout, PageContainer } from "@/components/management-layout";
import { getProduct } from "@/services/catalog-service";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  return (
    <ManagementLayout>
      <PageContainer>
        {product ? (
          <ProductEditor product={product} />
        ) : (
          <EmptyState title="Không tìm thấy sản phẩm" description="Sản phẩm không tồn tại hoặc đã bị xoá." />
        )}
      </PageContainer>
    </ManagementLayout>
  );
}
