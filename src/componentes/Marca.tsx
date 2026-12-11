// Marca do painel: um anel na cor do texto e o nome.
export default function Marca() {
    return (
        <span className="inline-flex items-center gap-3 text-xl font-medium tracking-[-0.02em]">
            <span aria-hidden="true" className="size-6 rounded-full border-[5px] border-ink" />
            Painel JWT
        </span>
    )
}
