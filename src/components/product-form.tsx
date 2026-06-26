import type { Category, Product } from "@prisma/client";
import { Save, Send } from "lucide-react";
import { saveProductAction } from "@/app/actions/market";

export function ProductForm({
  categories,
  product
}: {
  categories: Category[];
  product?: Product | null;
}) {
  return (
    <form action={saveProductAction} className="aether-panel grid gap-5 rounded-lg p-5">
      {product ? <input type="hidden" name="productId" value={product.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Título" name="title" defaultValue={product?.title} required />
        <Field label="Slug" name="slug" defaultValue={product?.slug} />
      </div>
      <label className="grid gap-2 text-sm">
        Descrição curta
        <input
          name="shortDescription"
          defaultValue={product?.shortDescription}
          required
          className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Descrição completa
        <textarea
          name="description"
          defaultValue={product?.description}
          required
          rows={6}
          className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
        />
      </label>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="grid gap-2 text-sm">
          Categoria
          <select
            name="categoryId"
            defaultValue={product?.categoryId}
            required
            className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
          >
            <option value="">Selecionar</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <Field label="Gênero" name="genre" defaultValue={product?.genre} required />
        <Field label="Preço em R$" name="price" defaultValue={product ? String(product.priceCents / 100) : ""} required />
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Field label="BPM" name="bpm" defaultValue={product?.bpm ? String(product.bpm) : ""} />
        <Field label="Tonalidade" name="key" defaultValue={product?.key ?? ""} />
        <Field label="DAW" name="daw" defaultValue={product?.daw ?? ""} />
        <Field label="Formato" name="format" defaultValue={product?.format ?? "WAV, MIDI"} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Licença" name="license" defaultValue={product?.license ?? "Licença pessoal"} required />
        <Field label="Tags separadas por vírgula" name="tags" defaultValue={product?.tags.join(", ")} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="URL da capa pública" name="coverUrl" defaultValue={product?.coverUrl ?? ""} />
        <Field label="URL da demo pública" name="demoAudioUrl" defaultValue={product?.demoAudioUrl ?? ""} />
        <Field label="Chave privada do arquivo" name="privateFileKey" defaultValue={product?.privateFileKey ?? ""} />
      </div>
      {product?.rejectionReason ? (
        <div className="rounded-md border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          Justificativa: {product.rejectionReason}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button
          name="intent"
          value="draft"
          className="aether-focus inline-flex items-center gap-2 rounded-md border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200"
        >
          <Save className="h-4 w-4" />
          Salvar rascunho
        </button>
        <button
          name="intent"
          value="review"
          className="aether-focus inline-flex items-center gap-2 rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink"
        >
          <Send className="h-4 w-4" />
          Enviar para análise
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <input
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
      />
    </label>
  );
}
