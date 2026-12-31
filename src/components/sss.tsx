export function Sss({ items, baslik = "Sık sorulan sorular" }: { items: { s: string; c: string }[]; baslik?: string }) {
  if (!items.length) return null;
  return (
    <>
      <h2>{baslik}</h2>
      <div className="faq">
        {items.map((x) => (
          <details key={x.s}><summary>{x.s}</summary><p>{x.c}</p></details>
        ))}
      </div>
    </>
  );
}

export function LinkGrid({ items, cat }: { items: { href: string; ad: string; n?: number; c?: number }[]; cat?: boolean }) {
  return (
    <ul className="link-grid">
      {items.map((x) => (
        <li key={x.href} className={cat && x.c != null ? `cat cat-${x.c}` : undefined}>
          <a href={x.href}><span>{x.ad}</span>{x.n != null ? <span className="count">{x.n}</span> : null}</a>
        </li>
      ))}
    </ul>
  );
}

/** Sayılı bağlantı çipleri (il, ilçe). */
export function Cipler({ items }: { items: { href: string; ad: string; n?: number }[] }) {
  return (
    <ul className="cipler">
      {items.map((x) => <li key={x.href}><a href={x.href}>{x.ad}{x.n ? <b>{x.n}</b> : null}</a></li>)}
    </ul>
  );
}

/** Üst banttaki tür çipleri; `aktif` olan vurgulanır. */
export function TurCipleri({ items, aktif }: { items: { href: string; ad: string; n: number; c: number; key: string }[]; aktif?: string }) {
  return (
    <ul className="hero-turler" aria-label="Türlere göre">
      {items.map((x) => (
        <li key={x.key} className={`cat-${x.c}`}><a href={x.href} aria-current={aktif === x.key ? "page" : undefined}><span className="dot" aria-hidden="true" />{x.ad} <b>{x.n}</b></a></li>
      ))}
    </ul>
  );
}
