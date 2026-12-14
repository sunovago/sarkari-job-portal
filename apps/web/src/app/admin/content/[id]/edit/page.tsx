import { ContentBuilderForm } from "@/features/admin/content-builder-form";

export default async function AdminEditContentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ContentBuilderForm mode="edit" entryId={id} />;
}
