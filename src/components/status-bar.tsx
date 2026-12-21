// Barra de estado del iPhone (hora, señal, wifi y batería), para que el demo empiece debajo de la isla, como en un celular real.
export function StatusBar() {
  return (
    <div className="flex h-[54px] shrink-0 items-center justify-between px-9 text-[17px] font-semibold text-white" aria-hidden="true">
      <span>9:41</span>
      <span className="flex items-center gap-[7px]">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="white"><rect y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" width="3" height="12" rx="1" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0" /><path d="M4.2 7.3a5.6 5.6 0 0 1 7.6 0" /><circle cx="8" cy="10.2" r="1.3" fill="white" stroke="none" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke="white" strokeOpacity=".45" /><rect x="2.5" y="2.5" width="18" height="8" rx="2" fill="white" /><path d="M24.5 4.5v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2z" fill="white" fillOpacity=".45" /></svg>
      </span>
    </div>
  )
}
