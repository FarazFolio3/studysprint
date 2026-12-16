// Reads a text field from submitted form data. Anything that isn't a string
// (a missing field or a file upload) is treated as empty.
export function readField(formData: FormData, name: string): string {
  const field = formData.get(name);
  return typeof field === "string" ? field : "";
}
