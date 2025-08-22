import React, { useState } from 'react';

/*
 Drawer displays:
 - Header: Title + Cuisine
 - Key/Value pairs: Description, Total Time (expand reveals cook_time & prep_time)
 - Nutrition table with required fields
*/
export default function RecipeDrawer({ recipe, onClose }) {
    const [expanded, setExpanded] = useState(false);

    if (!recipe) return null;

    // helper to parse calories (string "389 kcal" -> 389)
    // const parseCalories = (s) => {
    //     if (!s) return null;
    //     const m = s.toString().match(/(\d+)/);
    //     return m ? Number(m[1]) : null;
    // };

    const nutrients = recipe.nutrients || {};

    return (
        <div className="fixed inset-0 z-40 ">
            {/* backdrop */}
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />

            {/* drawer panel */}
            <div className="absolute right-0 top-0 bottom-0 w-full md:w-2/5 bg-amber-100 shadow-xl overflow-auto p-5">
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-xl text-amber-900 font-semibold">{recipe.title}</h2>
                        <div className="text-sm text-gray-500">{recipe.cuisine}</div>
                    </div>
                    <div>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 cursor-pointer">Close</button>
                    </div>
                </div>

                <div className="mt-4 space-y-4">
                    <div>
                        <div className="text-xs text-gray-500">Description</div>
                        <div className="mt-1 text-sm text-gray-800 whitespace-pre-wrap">{recipe.description || '—'}</div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs text-gray-500">Total Time</div>
                                <div className="text-sm text-gray-800">{recipe.total_time != null ? `${recipe.total_time} min` : '—'}</div>
                            </div>

                            <div className="text-sm">
                                <button
                                    className="text-amber-700 text-sm"
                                    onClick={() => setExpanded(!expanded)}
                                >
                                    {expanded ? 'Hide details' : 'Show details'}
                                </button>
                            </div>
                        </div>

                        {expanded && (
                            <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <div className="text-xs text-gray-500">Prep Time</div>
                                    <div>{recipe.prep_time != null ? `${recipe.prep_time} min` : '—'}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500">Cook Time</div>
                                    <div>{recipe.cook_time != null ? `${recipe.cook_time} min` : '—'}</div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="text-xs text-gray-500 mb-2">Nutrition</div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-amber-900 border-b">
                                        <th className="p-2">Calories</th>
                                        <th className="p-2">Carbs</th>
                                        <th className="p-2">Cholesterol</th>
                                        <th className="p-2">Fiber</th>
                                        <th className="p-2">Protein</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="align-top text-gray-600">
                                        <td className="p-2">{nutrients.calories || '—'}</td>
                                        <td className="p-2">{nutrients.carbohydrateContent || '—'}</td>
                                        <td className="p-2">{nutrients.cholesterolContent || '—'}</td>
                                        <td className="p-2">{nutrients.fiberContent || '—'}</td>
                                        <td className="p-2">{nutrients.proteinContent || '—'}</td>
                                    </tr>
                                </tbody>
                            </table>

                            {/* extra row for the other nutrients */}
                            <table className="w-full text-sm mt-3">
                                <thead>
                                    <tr className="text-left text-xs text-amber-900 border-b">
                                        <th className="p-2">Saturated Fat</th>
                                        <th className="p-2">Sodium</th>
                                        <th className="p-2">Sugar</th>
                                        <th className="p-2">Fat</th>
                                        <th className="p-2">Serves</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className='text-gray-600'>
                                        <td className="p-2">{nutrients.saturatedFatContent || '—'}</td>
                                        <td className="p-2">{nutrients.sodiumContent || '—'}</td>
                                        <td className="p-2">{nutrients.sugarContent || '—'}</td>
                                        <td className="p-2">{nutrients.fatContent || '—'}</td>
                                        <td className="p-2">{recipe.serves || '—'}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="text-right">
                        <button className="bg-amber-200/50 hover:bg-amber-200/40 text-gray-600 hover:text-gray-500 px-3 py-1 rounded mr-2 cursor-pointer" onClick={onClose}>Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
