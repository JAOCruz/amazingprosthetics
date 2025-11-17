const Loader = ({ label = "Cargando..." }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-brand-navy">
      <span className="w-10 h-10 border-4 border-brand-navy/30 border-t-brand-gold rounded-full animate-spin" />
      <p className="font-heading text-sm tracking-wide uppercase">{label}</p>
    </div>
  )
}

export default Loader

