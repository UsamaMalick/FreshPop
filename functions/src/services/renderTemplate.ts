import iTemplateParams from "../models/iTemplateParams";
import { TemplateParams } from "../models/TemplateParams";

export default function (template: string, data: iTemplateParams): string {
  return template
    .replace(TemplateParams.name, data.name)
    .replace(TemplateParams.body, data.body)
    .replace(TemplateParams.link, data.link);
}
