"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { ChefHatIcon, Loader2Icon, NewspaperIcon, Trash2Icon } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addComment,
  createCommunityPost,
  saveChefRecipe,
  saveProfile,
  type FormState,
} from "@/lib/community/actions";
import type { ChefPostFormat, ChefRecipe, Profile, RecipeText } from "@/lib/community/types";
import { useT } from "@/lib/i18n/client";

const textareaClass =
  "w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
const inputClass = "h-10 rounded-xl";

export function SubmitButton({
  children,
  pending = false,
  ...props
}: React.ComponentProps<typeof Button> & { pending?: boolean }) {
  const status = useFormStatus();
  const busy = pending || status.pending;
  return (
    <Button type="submit" size="lg" disabled={busy} {...props}>
      {busy ? <Loader2Icon className="animate-spin" /> : null}
      {children}
    </Button>
  );
}

type FormAction = (state: FormState, data: FormData) => Promise<FormState>;

/**
 * Como `<form action>`, pero conserva lo escrito si la acción devuelve un
 * error: React vacía el formulario al terminar cualquier acción.
 */
function useSavedForm(action: FormAction, { clearOnSuccess = false } = {}) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, dispatch, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.ok && clearOnSuccess) ref.current?.reset();
  }, [state, clearOnSuccess]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  return { state, pending, form: { ref, onSubmit } };
}

function FormError({ state }: { state: FormState }) {
  return state.error ? (
    <p role="alert" className="text-sm font-medium text-destructive">
      {state.error}
    </p>
  ) : null;
}

/** Botón de borrar con confirmación, para publicaciones y comentarios. */
export function DeleteButton({
  id,
  action,
  label,
  question,
}: {
  id: string;
  action: (data: FormData) => Promise<void>;
  label: string;
  question: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm(question)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label={label}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2Icon />
      </Button>
    </form>
  );
}

function PhotoField({ hasPhoto = false }: { hasPhoto?: boolean }) {
  const t = useT();
  return (
    <div className="space-y-2">
      <Label htmlFor="image">
        {hasPhoto ? t("Cambiar foto") : t("Foto (opcional)")}
      </Label>
      <input
        id="image"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="block w-full text-sm text-muted-foreground file:mr-3 file:h-9 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:text-sm file:font-medium file:text-secondary-foreground"
      />
    </div>
  );
}

export function CommunityComposer() {
  const t = useT();
  const { state, pending, form } = useSavedForm(createCommunityPost, { clearOnSuccess: true });
  return (
    <form {...form} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="body">{t("Comparte con la comunidad")}</Label>
        <textarea
          id="body"
          name="body"
          rows={3}
          required
          maxLength={3000}
          placeholder={t("Una duda, un truco, el cake que entregaste hoy…")}
          className={textareaClass}
        />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PhotoField />
        <SubmitButton pending={pending}>{t("Publicar")}</SubmitButton>
      </div>
      <FormError state={state} />
    </form>
  );
}

export function CommentForm({ postId }: { postId: string }) {
  const t = useT();
  const { state, pending, form } = useSavedForm(addComment, { clearOnSuccess: true });
  return (
    <form {...form} className="space-y-3">
      <input type="hidden" name="postId" value={postId} />
      <Label htmlFor="comment">{t("Añade un comentario")}</Label>
      <textarea
        id="comment"
        name="body"
        rows={2}
        required
        maxLength={1000}
        className={textareaClass}
      />
      <FormError state={state} />
      <SubmitButton pending={pending}>{t("Comentar")}</SubmitButton>
    </form>
  );
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const t = useT();
  const { state, pending, form } = useSavedForm(saveProfile);
  return (
    <form {...form} className="grid gap-4">
      <div className="space-y-2">
        <Label htmlFor="city">{t("Ciudad")}</Label>
        <Input id="city" name="city" maxLength={80} defaultValue={profile.city} className={inputClass} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="specialty">{t("Especialidad")}</Label>
        <Input
          id="specialty"
          name="specialty"
          maxLength={80}
          placeholder={t("Cakes de boda, cupcakes, fondant…")}
          defaultValue={profile.specialty}
          className={inputClass}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="instagram">Instagram</Label>
        <Input id="instagram" name="instagram" maxLength={60} placeholder="@" defaultValue={profile.instagram} className={inputClass} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="bio">{t("Sobre ti")}</Label>
        <textarea id="bio" name="bio" rows={3} maxLength={400} defaultValue={profile.bio} className={textareaClass} />
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          name="listed"
          defaultChecked={profile.listed}
          className="mt-0.5 size-4 accent-primary"
        />
        {t("Mostrar mi perfil a las demás suscriptoras")}
      </label>
      <FormError state={state} />
      <div className="flex items-center gap-3">
        <SubmitButton pending={pending}>{t("Guardar perfil")}</SubmitButton>
        {state.ok ? (
          <p role="status" className="text-sm text-muted-foreground">
            {t("Perfil guardado.")}
          </p>
        ) : null}
      </div>
    </form>
  );
}

function RecipeTextFields({
  suffix,
  legend,
  hint,
  value,
  format,
  required = false,
}: {
  suffix: "Es" | "En";
  legend: string;
  hint?: string;
  value?: RecipeText | null;
  format: ChefPostFormat;
  required?: boolean;
}) {
  const t = useT();
  return (
    <fieldset className="space-y-4">
      <legend className="text-lg font-semibold">{legend}</legend>
      {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      <div className="space-y-2">
        <Label htmlFor={`title${suffix}`}>{t("Título")}</Label>
        <Input id={`title${suffix}`} name={`title${suffix}`} required={required} maxLength={140} defaultValue={value?.title} className={inputClass} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`summary${suffix}`}>{format === "article" ? t("Entradilla") : t("Descripción")}</Label>
        <textarea id={`summary${suffix}`} name={`summary${suffix}`} rows={3} maxLength={600} defaultValue={value?.summary} className={textareaClass} />
      </div>
      {format === "article" ? (
        <div className="space-y-2">
          <Label htmlFor={`body${suffix}`}>{t("Texto del artículo")}</Label>
          <textarea
            id={`body${suffix}`}
            name={`body${suffix}`}
            rows={18}
            required={required}
            maxLength={20000}
            defaultValue={value?.body}
            aria-describedby={`body-help${suffix}`}
            className={textareaClass}
          />
          <p id={`body-help${suffix}`} className="text-sm text-muted-foreground">
            {t("Deja una línea en blanco entre párrafos. «## » crea un subtítulo, «- » una lista, «> » un recuadro destacado, **así** pone negrita y [texto](/dashboard/products) enlaza a una sección de la app.")}
          </p>
        </div>
      ) : (
        <>
      <div className="space-y-2">
        <Label htmlFor={`ingredients${suffix}`}>{t("Ingredientes, uno por línea")}</Label>
        <textarea id={`ingredients${suffix}`} name={`ingredients${suffix}`} rows={7} required={required} defaultValue={value?.ingredients.join("\n")} className={textareaClass} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`steps${suffix}`}>{t("Pasos, uno por línea")}</Label>
        <textarea id={`steps${suffix}`} name={`steps${suffix}`} rows={9} required={required} defaultValue={value?.steps.join("\n")} className={textareaClass} />
      </div>
        </>
      )}
    </fieldset>
  );
}

export function ChefRecipeForm({
  id,
  recipe,
  hasPhoto,
}: {
  id?: string;
  recipe?: ChefRecipe;
  hasPhoto?: boolean;
}) {
  const t = useT();
  const { state, pending, form } = useSavedForm(saveChefRecipe);
  const [format, setFormat] = useState<ChefPostFormat>(recipe?.format ?? "recipe");
  const formats = [
    { value: "recipe", label: t("Receta"), hint: t("Ingredientes y pasos"), Icon: ChefHatIcon },
    { value: "article", label: t("Artículo"), hint: t("Consejos, negocio, historias"), Icon: NewspaperIcon },
  ] as const;
  return (
    <form {...form} className="space-y-8">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-medium">{t("¿Qué vas a publicar?")}</legend>
        <div className="grid gap-3 sm:max-w-xl sm:grid-cols-2">
          {formats.map(({ value, label, hint, Icon }) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="format"
                value={value}
                checked={format === value}
                onChange={() => setFormat(value)}
                className="sr-only"
              />
              <Icon aria-hidden className="size-6 shrink-0 text-primary" />
              <span>
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-muted-foreground">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        {format === "recipe" ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="minutes">{t("Tiempo total (minutos)")}</Label>
              <Input id="minutes" name="minutes" type="number" min={1} defaultValue={recipe?.minutes ?? undefined} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="servings">{t("Porciones")}</Label>
              <Input id="servings" name="servings" maxLength={80} defaultValue={recipe?.servings} className={inputClass} />
            </div>
          </>
        ) : null}
        <PhotoField hasPhoto={hasPhoto} />
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <RecipeTextFields suffix="Es" legend="Español" value={recipe?.es} format={format} required />
        <RecipeTextFields
          suffix="En"
          legend="English"
          hint={t("Opcional. Sin traducción se muestra la versión en español.")}
          value={recipe?.en}
          format={format}
        />
      </div>
      <FormError state={state} />
      <SubmitButton pending={pending}>
        {id ? t("Guardar cambios") : format === "article" ? t("Publicar artículo") : t("Publicar receta")}
      </SubmitButton>
    </form>
  );
}
