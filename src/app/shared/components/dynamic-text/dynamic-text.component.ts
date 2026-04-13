import { Component, computed, input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { IText } from "./model/text.model";

@Component({
  selector: "app-dynamic-text",
  templateUrl: "./dynamic-text.component.html",
  imports: [CommonModule],
  styleUrls: ["./dynamic-text.component.scss"],
  standalone: true,
})
export class DynamicTextComponent {
  _itemTextSignal = input.required<IText>({ alias: "inputText" });

  _inputValuesSignal = input<{ [key: string]: string | number } | null>(null, {
    alias: "inputValues",
  });
  _auxTextSignal = input<string | null>(null);

  transformedTextSignal = computed<IText | null>(() => {
    const value = this._itemTextSignal() ?? {
      type: "html",
      content: this._auxTextSignal(),
      groupCode: "",
      moduleID: "",
      name: "",
      section: "",
    };

    const values = this._inputValuesSignal();

    if (!values || !value.content) {
      return value;
    }

    const transformedContent = value.content.replace(
      /{{\s*(\w+)\s*}}/g,
      (_, key) => String(values[key]) ?? "",
    );

    return {
      ...value,
      content: transformedContent,
    };
  });
}
