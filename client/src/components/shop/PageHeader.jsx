function PageHeader({ title, children }) {
  return (
    <div className="page-mast mb-6 flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-archivo text-3xl font-semibold tracking-tight text-[color:var(--shop-ink)] [font-stretch:87%] sm:text-4xl">
        {title}
      </h1>
      {children ? <div className="font-atkinson text-sm">{children}</div> : null}
    </div>
  )
}

export default PageHeader
