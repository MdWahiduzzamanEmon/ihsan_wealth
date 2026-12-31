/** Rows asked for at a time: Supabase's own limit for one request. */
const SIZE = 1000;

/** Every row of a query, page by page. `page` runs it for one range; a failed page throws. */
export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += SIZE) {
    const { data, error } = await page(from, from + SIZE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < SIZE) return rows;
  }
}
