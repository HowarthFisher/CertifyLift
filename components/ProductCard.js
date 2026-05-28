import Link from 'next/link'

function CheckIcon({ highlighted }) {
  return (
    <svg
      className={`w-4 h-4 mt-0.5 shrink-0 ${highlighted ? "text-blue-500" : "text-emerald-500"}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function ProductCard({ product }) {
  const { id, name, badge, description, price, priceNote, features, cta, highlighted } = product;

  return (
    <div
      className={`relative bg-white rounded-2xl p-8 flex flex-col gap-7 border transition-all duration-200 hover:shadow-xl ${
        highlighted
          ? "border-blue-500 shadow-lg shadow-blue-100 ring-1 ring-blue-500"
          : "border-slate-200 shadow-sm hover:border-slate-300"
      }`}
    >
      {badge && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="bg-blue-600 text-white text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-sm">
            {badge}
          </span>
        </div>
      )}

      {/* Header */}
      <div className="pt-1">
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-2 h-2 rounded-full ${highlighted ? "bg-blue-500" : "bg-slate-400"}`} />
          <span className={`text-xs font-semibold uppercase tracking-widest ${highlighted ? "text-blue-600" : "text-slate-400"}`}>
            {highlighted ? "Full Engineering Sign-Off" : "Standard Document"}
          </span>
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">{name}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
      </div>

      {/* Price */}
      <div className="border-t border-slate-100 pt-6">
        <div className="flex items-baseline gap-1.5">
          <span className="text-4xl font-extrabold text-slate-900 tracking-tight">{price}</span>
          <span className="text-slate-400 text-sm">{priceNote}</span>
        </div>
      </div>

      {/* Features */}
      <ul className="flex flex-col gap-3 flex-1">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
            <CheckIcon highlighted={highlighted} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Link
        href={`/order/${id}`}
        className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm tracking-wide text-center transition-all duration-150 block ${
          highlighted
            ? "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200 hover:shadow-lg hover:shadow-blue-300"
            : "bg-slate-900 text-white hover:bg-slate-700 shadow-sm"
        }`}
      >
        {cta} →
      </Link>
    </div>
  );
}
