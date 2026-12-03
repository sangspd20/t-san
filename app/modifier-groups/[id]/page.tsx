import { EmptyState } from "@/components/app-components";
import { ModifierEditor } from "@/components/catalog-components";
import { ManagementLayout, PageContainer } from "@/components/management-layout";
import { getModifierGroup } from "@/services/catalog-service";

export default async function ModifierGroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const group = getModifierGroup(id);
  return (
    <ManagementLayout>
      <PageContainer>
        {group ? (
          <ModifierEditor group={group} />
        ) : (
          <EmptyState title="Không tìm thấy nhóm tuỳ chọn" description="Nhóm tuỳ chọn không tồn tại hoặc đã bị xoá." />
        )}
      </PageContainer>
    </ManagementLayout>
  );
}
