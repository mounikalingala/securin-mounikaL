const mongoose = require('mongoose');

const RecipeSchema = new mongoose.Schema({
    cuisine: String,
    title: String,
    rating: { type: Number, default: null },
    prep_time: { type: Number, default: null },
    cook_time: { type: Number, default: null },
    total_time: { type: Number, default: null },
    description: String,
    nutrients: { type: Object },
    serves: String
}, { timestamps: true });

module.exports = mongoose.model('Recipe', RecipeSchema);
