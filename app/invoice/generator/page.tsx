import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { fetchInvoiceById } from '@/lib/db/queries';
import Editor from './Editor';
export const metadata = { title: 'Invoice editor' };
export default async function GeneratorPage({
  searchParams,
}: {
  searchParams: { id?: string | string[] };
}) {
  const userId = (await auth())?.user?.id;
  if (!userId) redirect('/login');
  const { id } = searchParams;
  if (Array.isArray(id)) notFound();
  const invoice = id ? await fetchInvoiceById(id) : null;
  if (id && !invoice) notFound();
  return <Editor key={id ?? 'new'} invoice={invoice} userId={userId} />;
}
