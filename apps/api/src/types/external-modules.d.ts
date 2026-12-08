declare module "json2csv" {
  export class Parser {
    parse(data: unknown[]): string;
  }
}

declare module "swagger-jsdoc" {
  namespace swaggerJsdoc {
    interface Options {
      definition: Record<string, unknown>;
      apis: string[];
    }
  }

  function swaggerJsdoc(options: swaggerJsdoc.Options): object;

  export = swaggerJsdoc;
}
