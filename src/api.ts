import type { Place, PlaceInput, User } from './types';

const SERVER_URL = import.meta.env.VITE_SERVER_URL;

// Error that also remembers the HTTP status code (e.g. 401 = bad token)
export class ApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

async function request<T>(
    path: string,
    method = 'GET',
    body?: unknown,
    token?: string,
): Promise<T> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers.Authorization = 'Bearer ' + token;
    }

    const response = await fetch(SERVER_URL + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();

    if (!response.ok) {
        // the server sends errors as { code, message }
        throw new ApiError(
            response.status,
            data.message ?? 'Something went wrong',
        );
    }
    return data as T;
}

// ---------- places ----------
export const getPlaces = () => request<Place[]>('/api/places');

export const addPlace = (place: PlaceInput, user: User) =>
    request<Place>(
        '/api/places',
        'POST',
        { ...place, UserID: user.ID },
        user.Token,
    );

export const editPlace = (id: number, place: PlaceInput, user: User) =>
    request<Place>(
        '/api/places/' + id,
        'PUT',
        { ...place, UserID: user.ID },
        user.Token,
    );

export const deletePlace = (id: number, user: User) =>
    request<Place>('/api/places/' + id, 'DELETE', undefined, user.Token);

// ---------- users ----------
export const login = (name: string, password: string) =>
    request<User>('/api/login', 'POST', { name, password });

// The server does not return a token on registration, so we log in right after
export const register = async (name: string, password: string) => {
    await request('/api/users', 'POST', { name, password });
    return login(name, password);
};

// ---------- local storage ----------
const USER_KEY = 'user';

export const saveUser = (user: User) =>
    localStorage.setItem(USER_KEY, JSON.stringify(user));

export const removeUser = () => localStorage.removeItem(USER_KEY);

export const loadUser = (): User | null => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
};
