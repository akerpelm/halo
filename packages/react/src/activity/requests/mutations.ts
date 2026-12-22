import { type ActivityJob, type RunOptions, activity, doneMessage, failMessage } from '../store/activity';

export type MutationActivity<TData = unknown, TVariables = unknown> = Omit<RunOptions<TData>, 'signal'> & {
  /** What is happening, in plain words. Pass a function to use what the mutation was called with. */
  title: string | ((variables: TVariables) => string);
};

type MutationLike = {
  meta?: Record<string, unknown>;
  state: { status: string; data: unknown; error: unknown; variables: unknown };
  execute(variables: unknown): Promise<unknown>;
};

/** The part of a TanStack `QueryClient` that `connectQueryClient` reads. */
export type QueryClientLike = {
  getMutationCache(): {
    getAll(): readonly MutationLike[];
    subscribe(listener: (event: { type: string; mutation?: MutationLike }) => void): () => void;
  };
};

const KEY = 'haloActivity';

const described = (mutation: MutationLike) => mutation.meta?.[KEY] as MutationActivity | undefined;

/**
 * Describe a TanStack Query mutation as a job. Pass the result as the mutation's `meta`.
 *
 * @example
 * useMutation({
 *   mutationFn: exportReport,
 *   meta: mutationActivity<Report>({ title: 'Exporting report', done: 'Report ready', failed: 'Export stopped' }),
 * });
 */
export function mutationActivity<TData = unknown, TVariables = unknown>(options: MutationActivity<TData, TVariables>): Record<string, unknown> {
  return { [KEY]: options };
}

/**
 * Show every mutation described with `mutationActivity()` as a job, wherever it is started.
 * Call it once, in the browser, with your `QueryClient`. Returns a function that disconnects it.
 */
export function connectQueryClient(client: QueryClientLike): () => void {
  const cache = client.getMutationCache();
  const jobs = new WeakMap<MutationLike, { job: ActivityJob; status: string }>();

  const sync = (mutation: MutationLike) => {
    const options = described(mutation);
    const { status, data, error, variables } = mutation.state;
    const known = jobs.get(mutation);
    if (!options || known?.status === status || (!known && status !== 'pending')) return;
    const { title, detail, done, failed, retry = true } = options;
    const job = known?.job ?? activity(typeof title === 'function' ? title(variables) : title, { detail });
    jobs.set(mutation, { job, status });
    if (status === 'success') job.done(...doneMessage(done, data));
    if (status === 'error') {
      const [reason, rest] = failMessage(failed, error);
      job.fail(reason, { ...rest, retry: retry ? () => void mutation.execute(variables).catch(() => undefined) : undefined });
    }
  };

  cache.getAll().forEach(sync);
  return cache.subscribe(({ mutation }) => mutation && sync(mutation));
}
