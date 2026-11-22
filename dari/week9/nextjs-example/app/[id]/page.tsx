interface DynamicPageProps {
  params: Promise<{ id: string }>;
}

export default async function DynamicPage({
  params,
}: DynamicPageProps) {
  const { id } = await params;

  return <div>This is Dynamic Page. Current id is {id}.</div>;
}