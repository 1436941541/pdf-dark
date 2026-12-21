import type { ReactNode } from "react";

export type QuickSpecRow = {
  label: string;
  value: ReactNode;
};

type QuickSpecsProps = {
  heading?: string;
  ariaLabel: string;
  rows: QuickSpecRow[];
  id?: string;
};

export function QuickSpecs({
  heading = "Quick Specs",
  ariaLabel,
  rows,
  id = "quick-specs",
}: QuickSpecsProps) {
  return (
    <section
      id={id}
      className="mx-auto max-w-4xl border-t border-neutral-900 px-6 py-10"
    >
      <h2 className="text-center text-xl font-bold text-neutral-100 sm:text-2xl">
        {heading}
      </h2>
      <div
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        className="mt-6 overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
      >
        <table className="w-full text-left text-sm leading-6">
          <tbody className="divide-y divide-neutral-800">
            {rows.map(({ label, value }) => (
              <tr key={label}>
                <th
                  scope="row"
                  className="w-44 px-4 py-3 align-top font-medium text-neutral-200 sm:w-56"
                >
                  {label}
                </th>
                <td className="px-4 py-3 align-top text-neutral-400">
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
