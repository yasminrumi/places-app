// Same field names as in the server (server/src/types.ts)
export type Place = {
    ID: number;
    Name: string;
    Latitude: number;
    Longitude: number;
    UserID: number;
};

// What POST /api/login returns
export type User = {
    ID: number;
    Name: string;
    Token: string;
};

// Data of the add / edit form
export type PlaceInput = {
    Name: string;
    Latitude: number;
    Longitude: number;
};
