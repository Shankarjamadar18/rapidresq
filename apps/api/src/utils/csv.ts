import { Parser } from "json2csv";

export function convertToCSV(data: any[]) {
  const plainData = data.map((item) =>
    item.toObject ? item.toObject() : item
  );

  const parser = new Parser();

  return parser.parse(plainData);
}