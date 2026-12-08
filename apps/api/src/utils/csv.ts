import { Parser } from "json2csv";

type DocumentLike = {
  toObject(): unknown;
};

const isDocumentLike = (value: unknown): value is DocumentLike =>
  typeof value === "object" &&
  value !== null &&
  "toObject" in value &&
  typeof value.toObject === "function";

export function convertToCSV(data: unknown[]) {
  const plainData = data.map((item) =>
    isDocumentLike(item) ? item.toObject() : item
  );

  const parser = new Parser();

  return parser.parse(plainData);
}
