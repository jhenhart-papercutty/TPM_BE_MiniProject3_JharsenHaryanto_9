const API_BASE_URL = "http://localhost:3000/api";
const TOKEN_KEY = "miniArenaToken";

export const GetToken = () => localStorage.getItem(TOKEN_KEY);
export const Logout = () => localStorage.removeItem(TOKEN_KEY);

// Reminder that authentications are post (create/login accounts) and get (authenticate) only
const PostJson = async (path, body) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    const payload = await response.json();
    if (!response.ok) {
        throw new Error(payload.message || `HTTP Error ${response.status}`);
    }
    return payload.data;
};

export const Register = (email, password) =>
    PostJson("/auth/register", { email, password });

export const Login = async (email, password) => {
    const data = await PostJson("/auth/login", { email, password });
    // Keep the token so the user stays logged in after a page reload
    localStorage.setItem(TOKEN_KEY, data.token);
    return data.user;
};

// Ask the server who the saved token belongs to (null = not logged in)
export const FetchCurrentUser = async () => {
    const token = GetToken();
    if (!token) return null;

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    // Expired or invalid token: forget it
    if (response.status === 401) {
        Logout();
        return null;
    }

    const payload = await response.json();
    if (!response.ok) {
        throw new Error(payload.message || `HTTP Error ${response.status}`);
    }
    return payload.data;
};

export const GetAvatarUrl = (filename) =>
    filename ? `http://localhost:3000/uploads/${filename}` : "./images/icon.png";

export const UploadAvatar = async (file) => {
    const formData = new FormData();
    formData.append("avatar", file);

    // No Content-Type here: the browser sets it for file uploads
    const response = await fetch(`${API_BASE_URL}/auth/avatar`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${GetToken()}` },
        body: formData,
    });

    const payload = await response.json();
    if (!response.ok) {
        const error = new Error(payload.message || `HTTP Error ${response.status}`);
        error.status = response.status;
        throw error;
    }
    return payload.data;
};
