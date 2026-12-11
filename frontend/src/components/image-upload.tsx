import * as React from "react";
import { PlusIcon, XIcon } from "lucide-react";

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

const MAX_SIZE_MB = 5;

type ImageUploadProps = {
  value: File[];
  onChange: (files: File[]) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  name?: string;
  ref?: React.Ref<HTMLInputElement>;
  disabled?: boolean;
  error?: string;
};

const sameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageUpload({
  value,
  onChange,
  onBlur,
  name,
  ref,
  disabled,
  error,
}: ImageUploadProps) {
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [inputError, setInputError] = React.useState<string>();
  const [previews, setPreviews] = React.useState<string[]>([]);
  const message = error || inputError;

  // Genera y libera las URLs de vista previa de los archivos elegidos
  React.useEffect(() => {
    const urls = value.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [value]);

  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (selected.length === 0) return;

    const accepted: File[] = [];
    let problem: string | undefined;

    for (const file of selected) {
      if (!file.type.startsWith("image/")) {
        problem = `"${file.name}" no es una imagen.`;
      } else if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        problem = `"${file.name}" supera los ${MAX_SIZE_MB} MB.`;
      } else if (
        [...value, ...accepted].some((existing) => sameFile(existing, file))
      ) {
        problem = `"${file.name}" ya fue agregada.`;
      } else {
        accepted.push(file);
      }
    }

    setInputError(problem);
    if (accepted.length > 0) onChange([...value, ...accepted]);
  };

  return (
    <Field data-invalid={Boolean(message)}>
      <FieldLabel htmlFor={id}>Imágenes</FieldLabel>
      <input
        ref={setRefs}
        id={id}
        name={name}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        disabled={disabled}
        onBlur={onBlur}
        onChange={handleFiles}
        aria-invalid={Boolean(message)}
        aria-describedby={`${id}-description${message ? ` ${id}-error` : ""}`}
      />
      <div>
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          <PlusIcon />
          Elegir imágenes
        </Button>
      </div>
      <FieldDescription id={`${id}-description`}>
        Elegí una o varias imágenes (máximo {MAX_SIZE_MB} MB cada una). Podés
        quitarlas antes de publicar.
      </FieldDescription>
      {message && <FieldError id={`${id}-error`}>{message}</FieldError>}
      {value.length > 0 && (
        <AttachmentGroup aria-label="Imágenes agregadas">
          {value.map((file, idx) => (
            <Attachment
              key={`${file.name}-${file.size}-${file.lastModified}`}
              orientation="vertical"
              state="idle"
            >
              <AttachmentMedia variant="image">
                {previews[idx] && (
                  <img src={previews[idx]} alt={`Imagen ${idx + 1}`} />
                )}
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle title={file.name}>
                  Imagen {idx + 1}
                </AttachmentTitle>
                <AttachmentDescription>
                  {formatSize(file.size)}
                </AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction
                  type="button"
                  className="bg-background/90"
                  aria-label={`Quitar imagen ${idx + 1}`}
                  disabled={disabled}
                  onClick={() => {
                    setInputError(undefined);
                    onChange(value.filter((item) => item !== file));
                  }}
                >
                  <XIcon />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          ))}
        </AttachmentGroup>
      )}
    </Field>
  );
}
