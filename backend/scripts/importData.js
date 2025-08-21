const fs = require('fs');
const mongoose = require('mongoose');
const Recipe = require('../models/Recipe');
require('dotenv').config();

async function importData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const rawData = fs.readFileSync('./US_recipes.json');
        const data = JSON.parse(rawData);

        const recipes = Object.values(data).map(r => ({
            cuisine: r.cuisine,
            title: r.title,
            rating: isNaN(r.rating) ? null : r.rating,
            prep_time: isNaN(r.prep_time) ? null : r.prep_time,
            cook_time: isNaN(r.cook_time) ? null : r.cook_time,
            total_time: isNaN(r.total_time) ? null : r.total_time,
            description: r.description,
            nutrients: r.nutrients,
            serves: r.serves
        }));

        await Recipe.deleteMany(); // clear old data
        await Recipe.insertMany(recipes);

        console.log("✅ Data imported successfully!");
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

importData();
