import React from 'react';
import RecipeTable from './components/RecipeTable';

export default function App() {
  return (
    <div className="min-h-screen p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Recipe Explorer</h1>
        <p className="text-sm text-gray-600">Browse recipes — filter, sort and view details.</p>
      </header>

      <main>
        <RecipeTable />
      </main>
    </div>
  );
}
