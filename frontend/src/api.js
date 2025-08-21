import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:4000/api' });

export async function fetchRecipes(page = 1, limit = 15) {
    const { data } = await api.get(`/recipes`, { params: { page, limit } });
    return data;
}

export async function searchRecipes(filters) {
    const { data } = await api.get(`/recipes/search`, { params: filters });
    return data;
}
