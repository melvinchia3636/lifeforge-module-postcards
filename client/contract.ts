export type EndpointEntriesRemove_OutputNO_CONTENT = void;

export interface Contract {
  entries: {
    create: EndpointEntriesCreate;
    ingest: EndpointEntriesIngest;
    list: EndpointEntriesList;
    remove: EndpointEntriesRemove;
    update: EndpointEntriesUpdate;
  };
  settings: {
    get: EndpointSettingsGet;
    rotate: EndpointSettingsRotate;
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
  } | null;
  is_location: boolean;
  acquisition_method: ("bought" | "free" | "gifted") | null;
  topic: string | null;
  acquisition_location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
  acquired_date: string;
  price: number | null;
  currency: string | null;
}
export interface EndpointEntriesCreate_OutputCREATED {
  id: string;
  front_image: string;
  back_image: string;
  aspect_ratio: number | null;
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  is_location: boolean;
  topic: string | null;
  acquisition_method: ("bought" | "free" | "gifted") | null;
  acquired_date: string;
  price: number | null;
  currency: string | null;
  created: string;
  updated: string;
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
  acquisition_location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
}
export interface EndpointEntriesIngest {
  method: "post";
  input: {
    body?: EndpointEntriesIngest_InputBody;
  };
  output: {
    CREATED: EndpointEntriesIngest_OutputCREATED;
  };
  media: {front_image: {optional: false}; back_image: {optional: false}};
}
export interface EndpointEntriesIngest_InputBody {
  token: string;
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  location?:
    | (
        | {
            name: string;
            formattedAddress: string;
            location: {
              latitude: number;
              longitude: number;
            };
          }
        | string
      )
    | null;
  is_location?: boolean | ("true" | "false");
  topic?: string | null;
  acquisition_location?:
    | (
        | {
            name: string;
            formattedAddress: string;
            location: {
              latitude: number;
              longitude: number;
            };
          }
        | string
      )
    | null;
  acquisition_method?: ("bought" | "free" | "gifted") | null;
  acquired_date: string;
  price?: (number | string) | null;
  currency?: string | null;
}
export interface EndpointEntriesIngest_OutputCREATED {
  id: string;
  front_image: string;
  back_image: string;
  aspect_ratio: number | null;
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  is_location: boolean;
  topic: string | null;
  acquisition_method: ("bought" | "free" | "gifted") | null;
  acquired_date: string;
  price: number | null;
  currency: string | null;
  created: string;
  updated: string;
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
  acquisition_location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
}
export interface EndpointEntriesList {
  method: "get";
  input: {
    query?: EndpointEntriesList_InputQuery;
  };
  output: {
    OK: EndpointEntriesList_OutputOK;
  };
  media: null;
}
export interface EndpointEntriesList_InputQuery {
  page: string;
  query?: string;
  size?: "5" | "6" | "7";
  material?: "paper" | "metal" | "wood";
  acquisition_method?: ("bought" | "free" | "gifted") | null;
}
export interface EndpointEntriesList_OutputOK {
  items: {
    id: string;
    front_image: string;
    back_image: string;
    aspect_ratio: number | null;
    size: "5" | "6" | "7";
    material: "paper" | "metal" | "wood";
    is_location: boolean;
    topic: string | null;
    acquisition_method: ("bought" | "free" | "gifted") | null;
    acquired_date: string;
    price: number | null;
    currency: string | null;
    created: string;
    updated: string;
    location: {
      name: string;
      formattedAddress: string;
      location: {
        latitude: number;
        longitude: number;
      };
    } | null;
    acquisition_location: {
      name: string;
      formattedAddress: string;
      location: {
        latitude: number;
        longitude: number;
      };
    } | null;
  }[];
  page: number;
  totalPages: number;
  totalItems: number;
  counts: {
    total: number;
    sizes: {
      "5": number;
      "6": number;
      "7": number;
    };
    materials: {
      paper: number;
      metal: number;
      wood: number;
    };
    acquisition_methods: {
      bought: number;
      free: number;
      gifted: number;
    };
  };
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
  } | null;
  is_location: boolean;
  acquisition_method: ("bought" | "free" | "gifted") | null;
  topic: string | null;
  acquisition_location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
  acquired_date: string;
  price: number | null;
  currency: string | null;
}
export interface EndpointEntriesUpdate_OutputOK {
  id: string;
  front_image: string;
  back_image: string;
  aspect_ratio: number | null;
  size: "5" | "6" | "7";
  material: "paper" | "metal" | "wood";
  is_location: boolean;
  topic: string | null;
  acquisition_method: ("bought" | "free" | "gifted") | null;
  acquired_date: string;
  price: number | null;
  currency: string | null;
  created: string;
  updated: string;
  location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
  acquisition_location: {
    name: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  } | null;
}
export interface EndpointSettingsGet {
  method: "get";
  input: {};
  output: {
    OK: EndpointSettingsGet_OutputOK;
  };
  media: null;
}
export interface EndpointSettingsGet_OutputOK {
  tokenLast4: string | null;
  tokenCreated: string | null;
}
export interface EndpointSettingsRotate {
  method: "post";
  input: {};
  output: {
    OK: EndpointSettingsRotate_OutputOK;
  };
  media: null;
}
export interface EndpointSettingsRotate_OutputOK {
  token: string;
  tokenLast4: string;
}
