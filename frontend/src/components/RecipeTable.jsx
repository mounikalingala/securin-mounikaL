import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';
import RecipeDrawer from './RecipeDrawer';

/*
 Features:
 - Fetch /api/recipes?page=&limit= (sorted by rating desc by backend)
 - Cell-level filters call /api/recipes/search
 - Pagination + page-size (15-50)
 - Click row to open drawer with details
*/

const defaultPageSize = 15;
const pageSizeOptions = [15, 20, 30, 40, 50];

function Stars({ value }) {
    const v = Number(value) || 0;
    const full = Math.floor(v);
    const half = v - full >= 0.5;
    return (
        <div title={`${v.toFixed(1)} / 5`} className="flex items-center space-x-1">
            <div className="text-yellow-500">
                {Array.from({ length: 5 }).map((_, i) => {
                    if (i < full) return <span key={i}>★</span>;
                    if (i === full && half) return <span key={i}>☆</span>; // approximate half visually
                    return <span key={i}>☆</span>;
                })}
            </div>
            <div className="text-xs text-gray-500 ml-1">{v ? v.toFixed(1) : '—'}</div>
        </div>
    );
}

export default function RecipeTable() {
    const [data, setData] = useState([]);
    // const [recipes, setRecipes] = useState([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(defaultPageSize);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    // filters state
    const [filterTitle, setFilterTitle] = useState('');
    const [filterCuisine, setFilterCuisine] = useState('');
    const [filterRatingOp, setFilterRatingOp] = useState('>='); // >=, <=, =
    const [filterRatingVal, setFilterRatingVal] = useState('');
    const [filterTotalTimeOp, setFilterTotalTimeOp] = useState('<=');
    const [filterTotalTimeVal, setFilterTotalTimeVal] = useState('');
    const [filterCaloriesOp, setFilterCaloriesOp] = useState('<=');
    const [filterCaloriesVal, setFilterCaloriesVal] = useState('');

    // drawer
    const [selected, setSelected] = useState(null);

    const fetchAll = useCallback(async (p = page, l = limit) => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/api/recipes?page=${p}&limit=${l}`);
            setData(res.data.data || []);
            setTotal(res.data.total || 0);
            setPage(res.data.page || p);
            setLimit(res.data.limit || l);
        } catch (err) {
            console.error(err);
            setData([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    }, [page, limit]);

    // useEffect(() => {
    //     fetch("http://localhost:5000/api/recipes")
    //         .then((res) => res.json())
    //         .then((data) => setRecipes(console.log(data[0])))
    //         .catch((err) => console.error("Error fetching recipes:", err));
    // }, []);

    useEffect(() => {
        // if any filter active, we keep page at 1 and call search instead
        const hasFilter =
            filterTitle || filterCuisine || filterRatingVal || filterTotalTimeVal || filterCaloriesVal;
        if (!hasFilter) {
            fetchAll(page, limit);
        } else {
            // call search
            doSearch(1, limit);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, limit]);

    // build query string for /search endpoint
    const buildSearchQuery = (p = 1, l = limit) => {
        const params = new URLSearchParams();
        if (filterTitle) params.append('title', filterTitle);
        if (filterCuisine) params.append('cuisine', filterCuisine);
        if (filterRatingVal) params.append('rating', `${filterRatingOp}${filterRatingVal}`);
        if (filterTotalTimeVal) params.append('total_time', `${filterTotalTimeOp}${filterTotalTimeVal}`);
        if (filterCaloriesVal) params.append('calories', `${filterCaloriesOp}${filterCaloriesVal}`);
        // optional: include page/limit for consistent UX (server search returns all; we can paginate client-side or server-side)
        params.append('page', p);
        params.append('limit', l);
        return params.toString();
    };

    const doSearch = async (p = 1, l = limit) => {
        setLoading(true);
        try {
            const q = buildSearchQuery(p, l);
            const res = await axios.get(`${API_BASE}/api/recipes/search?${q}`);
            // backend returns { data: [...] } — we will do client-side pagination if many results
            let list = res.data.data || [];
            // sort by rating desc (in case backend didn't)
            list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            // apply pagination client-side
            const start = (p - 1) * l;
            const paginated = list.slice(start, start + l);
            setData(paginated);
            setTotal(list.length);
            setPage(p);
            setLimit(l);
        } catch (err) {
            console.error(err);
            setData([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    const onFilterApply = () => {
        // go to page 1 for filtered results
        doSearch(1, limit);
    };

    const onClearFilters = () => {
        setFilterTitle('');
        setFilterCuisine('');
        setFilterRatingOp('>=');
        setFilterRatingVal('');
        setFilterTotalTimeOp('<=');
        setFilterTotalTimeVal('');
        setFilterCaloriesOp('<=');
        setFilterCaloriesVal('');
        // fetch all page 1
        fetchAll(1, limit);
    };

    // pagination handlers
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const gotoPage = (p) => {
        // if filters active, call search with page p; else fetchAll
        const hasFilter =
            filterTitle || filterCuisine || filterRatingVal || filterTotalTimeVal || filterCaloriesVal;
        if (hasFilter) {
            doSearch(p, limit);
        } else {
            fetchAll(p, limit);
        }
    };

    if (!data.length) {
        return <p className="p-4">No recipes found.</p>;
    }

    console.log(data[0])

    return (
        <div className="bg-amber-50/40 rounded shadow p-4 border-1 border-amber-900/20">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                    <div className='flex gap-4'>
                        <label className="block text-sm mt-1 text-gray-500">Results per page</label>
                        <select
                            value={limit}
                            onChange={(e) => { setLimit(parseInt(e.target.value)); setPage(1); }}
                            className="border rounded px-2 py-1"
                        >
                            {pageSizeOptions.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <button
                            onClick={onClearFilters}
                            className="bg-amber-900 text-amber-100 px-3 py-1 rounded text-sm"
                        >
                            Clear filters
                        </button>
                    </div>
                </div>

                <div className="text-sm text-gray-600">
                    {loading ? 'Loading...' : `Showing ${data.length} of ${total} recipes`}
                </div>
            </div>

            {/* Filters row */}
            <div className="mb-3 grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                    <label className="text-xs text-gray-500">Title (partial)</label>
                    <input
                        className="w-full border rounded px-2 py-1"
                        value={filterTitle}
                        onChange={(e) => setFilterTitle(e.target.value)}
                        placeholder="e.g., pie"
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-500">Cuisine</label>
                    <input
                        className="w-full border rounded px-2 py-1"
                        value={filterCuisine}
                        onChange={(e) => setFilterCuisine(e.target.value)}
                        placeholder="e.g., Southern Recipes"
                    />
                </div>

                <div className="flex space-x-2">
                    <div className="flex-1">
                        <label className="text-xs text-gray-500">Rating</label>
                        <div className="flex space-x-2">
                            <select className="border rounded px-2 py-1" value={filterRatingOp} onChange={(e) => setFilterRatingOp(e.target.value)}>
                                <option value=">=">≥</option>
                                <option value="<=">≤</option>
                                <option value="=">=</option>
                            </select>
                            <input
                                className="flex-1 border rounded px-2 py-1"
                                value={filterRatingVal}
                                onChange={(e) => setFilterRatingVal(e.target.value)}
                                placeholder="4.5"
                                type="number"
                                step="0.1"
                                min="0"
                                max="5"
                            />
                        </div>
                    </div>

                    <div className="flex-1">
                        <label className="text-xs text-gray-500">Total Time (mins)</label>
                        <div className="flex space-x-2">
                            <select className="border rounded px-2 py-1" value={filterTotalTimeOp} onChange={(e) => setFilterTotalTimeOp(e.target.value)}>
                                <option value="<=">≤</option>
                                <option value=">=">≥</option>
                                <option value="=">=</option>
                            </select>
                            <input
                                className="flex-1 border rounded px-2 py-1"
                                value={filterTotalTimeVal}
                                onChange={(e) => setFilterTotalTimeVal(e.target.value)}
                                placeholder="120"
                                type="number"
                                min="0"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="text-xs text-gray-500">Calories</label>
                    <div className="flex space-x-2">
                        <select className="border rounded px-2 py-1" value={filterCaloriesOp} onChange={(e) => setFilterCaloriesOp(e.target.value)}>
                            <option value="<=">≤</option>
                            <option value=">=">≥</option>
                            <option value="=">=</option>
                        </select>
                        <input
                            className="flex-1 border rounded px-2 py-1"
                            value={filterCaloriesVal}
                            onChange={(e) => setFilterCaloriesVal(e.target.value)}
                            placeholder="400"
                            type="number"
                            min="0"
                        />
                    </div>
                </div>
            </div>

            <div className="flex justify-end mb-3">
                <button onClick={onFilterApply} className="bg-amber-900 text-amber-100 px-3 py-1 rounded">Apply filters</button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse">
                    <thead>
                        <tr className="text-left text-sm text-amber-900 border-b">
                            <th className="p-2">Title</th>
                            <th className="p-2 w-40">Cuisine</th>
                            <th className="p-2 w-32">Rating</th>
                            <th className="p-2 w-32">Total Time</th>
                            <th className="p-2 w-28">Serves</th>
                        </tr>
                    </thead>

                    <tbody>
                        {data.length === 0 && !loading ? (
                            <tr><td colSpan="5" className="p-6 text-center text-gray-500">No results found</td></tr>
                        ) : data.map((r) => (
                            <tr
                                key={r._id || r.id || r.title}
                                className="cursor-pointer hover:bg-amber-100/10 border-b"
                                onClick={() => setSelected(r)}
                            >
                                <td className="p-3 align-top">
                                    <div className="font-medium truncate-2" style={{ maxWidth: '34rem' }}>{r.title}</div>
                                    <div className="text-xs text-gray-500 mt-1">{r.description ? (r.description.length > 120 ? r.description.slice(0, 120) + '...' : r.description) : ''}</div>
                                </td>
                                <td className="p-3 align-top">{r.cuisine || '—'}</td>
                                <td className="p-3 align-top"><Stars value={r.rating} /></td>
                                <td className="p-3 align-top">{r.total_time != null ? `${r.total_time} min` : '—'}</td>
                                <td className="p-3 align-top">{r.serves || '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-600">
                    Page {page} of {totalPages}
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => gotoPage(1)}
                        disabled={page === 1}
                        className={`px-3 py-1 rounded ${page === 1 ? 'bg-gray-50/70 text-gray-400 border border-gray-200' : 'bg-transparant border-1 border-amber-900/30 hover:border-amber-900 cursor-pointer text-amber-900'}`}
                    >First</button>
                    <button
                        onClick={() => gotoPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className={`px-3 py-1 rounded ${page === 1 ? 'bg-gray-100/70 text-gray-400 border border-gray-200' : "bg-transparant border-1 border-amber-900/30 hover:border-amber-900 cursor-pointer text-amber-900"}`}
                    >Prev</button>

                    <div className="px-3 py-1 rounded bg-transparant border-1 border-amber-900 text-amber-900 font-semibold">
                        Go to
                        <input
                            type="number"
                            min="1"
                            max={totalPages}
                            value={page}
                            onChange={(e) => gotoPage(Math.min(Math.max(1, Number(e.target.value || 1)), totalPages))}
                            className="ml-2 w-16 px-1 border rounded text-center outline-0"
                        />
                    </div>

                    <button
                        onClick={() => gotoPage(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className={`px-3 py-1 rounded ${page === totalPages ? 'bg-gray-50/70 text-gray-400 border border-gray-200' : 'bg-transparant border-1 border-amber-900/30 hover:border-amber-900 cursor-pointer text-amber-900'}`}
                    >Next</button>
                    <button
                        onClick={() => gotoPage(totalPages)}
                        disabled={page === totalPages}
                        className={`px-3 py-1 rounded ${page === totalPages ? 'bg-gray-50/70 text-gray-400 border border-gray-200' : 'bg-transparant border-1 border-amber-900/30 hover:border-amber-900 cursor-pointer text-amber-900'}`}
                    >Last</button>
                </div>
            </div>

            {/* Drawer */}
            <RecipeDrawer recipe={selected} onClose={() => setSelected(null)} />


        </div>
    );
}
