const express = require('express');
const Recipe = require('../models/Recipe');
const router = express.Router();

// 1. Get all recipes (paginated & sorted by rating)
router.get('/', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    try {
        const recipes = await Recipe.find()
            .sort({ rating: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Recipe.countDocuments();
        res.json({ page, limit, total, data: recipes });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Search recipes
// router.get('/search', async (req, res) => {
//     const { title, cuisine, rating, total_time, calories } = req.query;
//     let query = {};

//     if (title) query.title = { $regex: title, $options: 'i' };
//     if (cuisine) query.cuisine = cuisine;
//     if (rating) query.rating = eval(`({ $${rating[0]}: ${rating.slice(2)} })`);
//     if (total_time) query.total_time = eval(`({ $${total_time[0]}: ${total_time.slice(2)} })`);
//     if (calories) {
//         const val = parseInt(calories.replace(/[^0-9]/g, ''));
//         if (calories.includes(">=")) query["nutrients.calories"] = { $gte: `${val} kcal` };
//         else if (calories.includes("<=")) query["nutrients.calories"] = { $lte: `${val} kcal` };
//         else query["nutrients.calories"] = `${val} kcal`;
//     }

//     try {
//         const results = await Recipe.find(query).sort({ rating: -1 });
//         res.json({ data: results });
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });

router.get("/search", async (req, res) => {
    try {
        const { title, cuisine, rating, total_time, calories } = req.query;

        let filter = {};

        // Title (partial match)
        if (title) {
            filter.title = { $regex: title, $options: "i" };
        }

        // Cuisine (exact match)
        if (cuisine) {
            filter.cuisine = cuisine;
        }

        // Rating filter (e.g., >=4.5 or <=3 or =5)
        if (rating) {
            const match = rating.match(/(>=|<=|=)(\d+(\.\d+)?)/);
            if (match) {
                const operatorMap = { ">=": "$gte", "<=": "$lte", "=": "$eq" };
                filter.rating = { [operatorMap[match[1]]]: parseFloat(match[2]) };
            }
        }

        // Total time filter
        if (total_time) {
            const match = total_time.match(/(>=|<=|=)(\d+)/);
            if (match) {
                const operatorMap = { ">=": "$gte", "<=": "$lte", "=": "$eq" };
                filter.total_time = { [operatorMap[match[1]]]: parseInt(match[2]) };
            }
        }

        // Calories filter (nutrients.calories field is a string like "389 kcal")
        if (calories) {
            const match = calories.match(/(>=|<=|=)(\d+)/);
            if (match) {
                const operatorMap = { ">=": "$gte", "<=": "$lte", "=": "$eq" };
                filter["nutrients.calories"] = { [operatorMap[match[1]]]: `${match[2]} kcal` };
            }
        }

        const recipes = await Recipe.find(filter);
        res.json({ data: recipes });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});


module.exports = router;
