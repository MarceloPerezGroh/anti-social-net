import { useTag } from "@/hooks/useTag";
import { cn } from "@/lib/utils";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

type CategorySelectProps = {
  value: string;
  onChange: (categoryId: string) => void;
  disabled?: boolean;
  error?: string;
};

export function CategorySelect({
  value,
  onChange,
  disabled,
  error,
}: CategorySelectProps) {
  const { categories } = useTag();

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel>Categoría</FieldLabel>
      {categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No hay categorías cargadas.
        </p>
      ) : (
        <div
          role="radiogroup"
          aria-label="Categoría"
          className="flex flex-wrap gap-2"
        >
          {categories.map((category) => {
            const selected = category.id === value;
            return (
              <button
                key={category.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onChange(category.id)}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm transition-colors disabled:opacity-50",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-muted/50 text-foreground hover:bg-accent"
                )}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      )}
      {error && <FieldError errors={[{ message: error }]} />}
    </Field>
  );
}
