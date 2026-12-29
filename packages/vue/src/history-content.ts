import { isIsoDate } from "@shlz/behaviors";
import { Comment, Fragment, Text, isVNode } from "vue";
const zonedTime =
  /^T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/;
export function validTimestamp(value: string) {
  return (
    isIsoDate(value.slice(0, 10)) &&
    (value.length === 10 || zonedTime.test(value.slice(10)))
  );
}

export function hasContent(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasContent);
  if (!isVNode(value))
    return (
      typeof value === "number" ||
      (typeof value === "string" && value.trim() !== "")
    );
  if (value.type === Fragment || value.type === Text)
    return hasContent(value.children);
  return value.type !== Comment;
}
