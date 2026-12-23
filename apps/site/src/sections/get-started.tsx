import { buttonClass } from '../components/button';
import { InstallChip } from '../components/install-chip';
import { Link } from '../components/link';

export function GetStarted() {
  return (
    <section aria-labelledby="get-started" className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-4 py-24 sm:px-8 lg:py-32">
        <h2 id="get-started" className="m-0 max-w-[18ch] text-[clamp(2.25rem,5.4vw,4.25rem)] leading-[1] font-semibold tracking-[-0.03em]">
          Put your first job on screen.
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link href="/docs/getting-started" className={buttonClass({ tone: 'primary', size: 'lg' })}>
            Get started
          </Link>
          <InstallChip />
        </div>
      </div>
    </section>
  );
}
