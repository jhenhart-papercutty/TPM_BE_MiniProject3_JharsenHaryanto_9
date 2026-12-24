import { GetToken } from "./auth.js";
const API_BASE_URL = "http://localhost:3000/api";

// Cached fighters to allow quick retrival of fighters and stuffs
let cachedFighters = [];
let cachedTypes = [];
let stats = { wins: 0, losses: 0 };

// Internal helper template for all fetch() calls
const RequestJson = async (url, options = {}) => {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            ...(GetToken() ? { Authorization: `Bearer ${GetToken()}` } : {}),
            ...options.headers,
        },
        ...options,
    });

    if (response.status === 204) {
        return null;
    }

    const payload = await response.json();
    if (!response.ok) {
        // Skips all following code and goes straight to whatever lowest try-catch block exist
        const error = new Error(payload.message || `HTTP Error ${response.status}`);
        error.status = response.status;
        throw error;
    }

    return payload.data;
};

// READ: Take all character types in database
export const FetchAllTypes = async () => {
    const types = await RequestJson(`${API_BASE_URL}/types`);
    cachedTypes = types;
    return types.map((t) => ({ ...t }));
};

// READ: Fetch fighter list with optional ?type= parameter (from character type)
export const FetchFighters = async (filterType = "All") => {
    // Ternary, if filter exist and not All then use the given filterType, else we treat empty like all
    const query = 
        filterType && filterType !== "All"
            ? `?type=${encodeURIComponent(filterType)}`
            : "";

    const fighters = await RequestJson(`${API_BASE_URL}/fighters${query}`);

    if (filterType === "All") {
        cachedFighters = fighters;
    }

    return fighters.map((f) => ({ ...f }));
};

// Get a copy of the cached fighter
export const GetCachedFighters = () => cachedFighters.map((f) => ({ ...f }));

// Get one of the cached fighter
export const GetFighterFromCacheById = (id) => {
    const found = cachedFighters.find((f) => f.id === Number(id));
    return found ? { ...found } : null;
};

// CREATE: Send a new fighter to database via POST
export const AddFighter = async ({ name, hp, atk, sp_atk, typeId }) => {
    const created = await RequestJson(`${API_BASE_URL}/fighters`, {
        method: "POST",
        body: JSON.stringify({
            name,
            hp: Number(hp),
            atk: Number(atk),
            sp_atk,
            typeId: Number(typeId),
        }),
    });

    // Store it for quick access, return it just in case
    cachedFighters.push(created);
    return { ...created };
};

// UPDATE: Update a fighter in database via PUT
export const UpdateFighter = async (id, { name, hp, atk, sp_atk, typeId }) => {
    
    const updated = await RequestJson(`${API_BASE_URL}/fighters/${Number(id)}`, {
        method: "PUT",
        body: JSON.stringify({
            name,
            hp: Number(hp),
            atk: Number(atk),
            sp_atk,
            typeId: Number(typeId),
        }),
    });

    const index = cachedFighters.findIndex((f) => f.id === Number(id));
    if (index !== -1) {
        cachedFighters[index] = updated;
    }

    return { ...updated };
};

// DELETE: fighter from database via DELETE
export const DeleteFighterWithId = async (id) => {
    await RequestJson(`${API_BASE_URL}/fighters/${Number(id)}`, {
        method: "DELETE",
    });

    cachedFighters = cachedFighters.filter((f) => f.id !== Number(id));
};

// Lokal arena statistics and updating it 
export const GetStats = () => ({ ...stats });

export const RecordBattleResult = (isWin) => {
    if (isWin) stats.wins += 1;
    else stats.losses += 1;
};