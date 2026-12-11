import * as React from "react";
import { PlusIcon, XIcon } from "lucide-react";

import { useTag } from "@/hooks/useTag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

const MAX_CUSTOM_TAGS = 5;
const TAG_REGEX = /^[\p{L}\p{N}_-]+$/u;

// "  #Mi Etiqueta " -> "mi-etiqueta"
export function normalizeTagName(raw: string) {
  return raw
    .trim()
    .replace(/^#+/, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

type TagSelectProps = {
  value: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
  error?: string;
};

export function TagSelect({
  value,
  onChange,
  disabled,
  error,
}: TagSelectProps) {
  const { customTags, categories } = useTag();
  const inputId = React.useId();
  const listId = React.useId();
  const [input, setInput] = React.useState("");
  const [inputError, setInputError] = React.useState<string>();
  const message = error || inputError;

  const suggestions = customTags
    .map((tag) => tag.name)
    .filter((name) => !value.includes(name));

  const handleAdd = () => {
    const name = normalizeTagName(input);
    if (!name) return;

    if (name.length < 2 || name.length > 50) {
      setInputError("La etiqueta debe tener entre 2 y 50 caracteres.");
      return;
    }
    if (!TAG_REGEX.test(name)) {
      setInputError("Usá solo letras, números, guiones y guiones bajos.");
      return;
    }
    if (value.includes(name)) {
      setInputError("Esa etiqueta ya fue agregada.");
      return;
    }
    if (categories.some((c) => normalizeTagName(c.name) === name)) {
      setInputError("Eso ya es una categoría: elegila arriba.");
      return;
    }
    if (value.length >= MAX_CUSTOM_TAGS) {
      setInputError(`Podés agregar hasta ${MAX_CUSTOM_TAGS} etiquetas.`);
      return;
    }

    setInputError(undefined);
    onChange([...value, name]);
    setInput("");
  };

  return (
    <Field data-invalid={Boolean(message)}>
      <FieldLabel htmlFor={inputId}>Etiquetas propias (opcional)</FieldLabel>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={inputId}
          list={listId}
          placeholder="Escribí una etiqueta y presioná Enter"
          value={input}
          disabled={disabled}
          onChange={(e) => {
            setInput(e.target.value);
            if (inputError) setInputError(undefined);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          aria-invalid={Boolean(message)}
        />
        <datalist id={listId}>
          {suggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <Button
          type="button"
          variant="outline"
          className="w-full shrink-0 sm:w-auto"
          disabled={disabled || !input.trim()}
          onClick={handleAdd}
        >
          <PlusIcon />
          Agregar
        </Button>
      </div>
      <FieldDescription>
        Si la etiqueta no existe, se crea al publicar. Máximo {MAX_CUSTOM_TAGS}.
      </FieldDescription>
      {message && <FieldError errors={[{ message }]} />}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((name) => (
            <span
              key={name}
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-sm text-secondary-foreground"
            >
              #{name}
              <button
                type="button"
                aria-label={`Quitar etiqueta ${name}`}
                disabled={disabled}
                onClick={() => onChange(value.filter((item) => item !== name))}
                className="rounded-full p-0.5 hover:bg-foreground/10 disabled:opacity-50"
              >
                <XIcon className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </Field>
  );
}
