export type EndpointEntriesList_OutputOK = {
  id: string;
  front_image: string;
  back_image: string;
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  acquired_date: string;
  created: string;
  updated: string;
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  };
}[];
export type EndpointEntriesRemove_OutputNO_CONTENT = void;

export interface Contract {
  entries: {
    create: EndpointEntriesCreate;
    list: EndpointEntriesList;
    remove: EndpointEntriesRemove;
    update: EndpointEntriesUpdate;
  };
}
export interface EndpointEntriesCreate {
  method: "post";
  input: {
    body?: EndpointEntriesCreate_InputBody;
  };
  output: {
    CREATED: EndpointEntriesCreate_OutputCREATED;
  };
  media: {front_image: {optional: false}; back_image: {optional: false}};
}
export interface EndpointEntriesCreate_InputBody {
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  };
  acquired_date: string;
}
export interface EndpointEntriesCreate_OutputCREATED {
  id: string;
  front_image: string;
  back_image: string;
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  acquired_date: string;
  created: string;
  updated: string;
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  };
}
export interface EndpointEntriesList {
  method: "get";
  input: {};
  output: {
    OK: EndpointEntriesList_OutputOK;
  };
  media: null;
}
export interface EndpointEntriesRemove {
  method: "post";
  input: {
    query?: EndpointEntriesRemove_InputQuery;
  };
  output: {
    NO_CONTENT: EndpointEntriesRemove_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointEntriesRemove_InputQuery {
  id: string;
}
export interface EndpointEntriesUpdate {
  method: "post";
  input: {
    query?: EndpointEntriesUpdate_InputQuery;
    body?: EndpointEntriesUpdate_InputBody;
  };
  output: {
    OK: EndpointEntriesUpdate_OutputOK;
  };
  media: {front_image: {optional: true}; back_image: {optional: true}};
}
export interface EndpointEntriesUpdate_InputQuery {
  id: string;
}
export interface EndpointEntriesUpdate_InputBody {
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  };
  acquired_date: string;
}
export interface EndpointEntriesUpdate_OutputOK {
  id: string;
  front_image: string;
  back_image: string;
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  acquired_date: string;
  created: string;
  updated: string;
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  };
}
