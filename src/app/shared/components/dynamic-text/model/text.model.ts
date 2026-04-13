export interface IText {
    moduleID: string;
    groupCode: string;
    section: string;
    name: string;
    type: string;
    content: string;
}

export interface ITextMap {
  [key: string]: {
    [key: string]: IText;
  };
}