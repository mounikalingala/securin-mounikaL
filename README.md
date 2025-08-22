
# Recipe Data Collection and API Development

This project parses a JSON file of recipes, stores them in a MongoDB database, exposes RESTful APIs for querying, and provides a React (Vite) frontend to display, search, and filter recipes.

---

## Images

![Recipe filters](https://res.cloudinary.com/dblomc9cr/image/upload/v1755863414/Screenshot_2025-08-22_170949_yekox9.png)

![Recipe Table](https://res.cloudinary.com/dblomc9cr/image/upload/v1755863423/Screenshot_2025-08-22_171551_qc5x4k.png)

![Recipe information](https://res.cloudinary.com/dblomc9cr/image/upload/v1755863433/Screenshot_2025-08-22_171616_lcjwvn.png)

## Tech Stack
- **Backend**: Node.js + Express + Mongoose
- **Database**: MongoDB (Atlas or Local)
- **Frontend**: React (Vite) + Tailwind CSS
- **JSON Parsing**: Node.js `fs` + Mongoose models

---

## 📂 Project Structure
```
securin-recipes-assessment/
│── backend/ # Node.js + Express API
│ ├── models/Recipe.js # Mongoose schema
│ ├── routes/recipeRoutes.js # API routes
│ ├── server.js # Express server entrypoint
│ ├── scripts/importData.js # JSON parsing & DB insertion script
│ ├── package.json
│ | .env # MongoDB URI & environment config
| └── US_recipes.json # Provided recipe dataset
│── frontend/ # React (Vite) frontend
│ ├── src/
│ │ ├── components/ # RecipeTable, Drawer, etc.
│ │ ├── App.jsx
│ │ └── main.jsx
│ ├── package.json
│ └── vite.config.js
│── README.md
```

## Setup Instructions

### 1. Clone Repo
```
git clone https://github.com/mounikalingala/securin-mounikaL.git
cd securin-recipes-assessment
```

### 2. Backend Setup

```
cd backend
npm install
```

Create a .env file in backend/:

```
MONGO_URI=mongodb+srv://mounikagoudlingala:mounika@cluster0.bswlgen.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0

```
configure MongoDB Atlas 

Load data into MongoDB:

```
node importData.js
```

Start backend:

```
nodemon server.js
```

Server will run at: http://localhost:5000

### 3. Frontend Setup

```
cd frontend
npm install
npm run dev
```

Frontend will run at: http://localhost:5173

## Database Schema

Using MongoDB + Mongoose:

```
Database Schema

Using MongoDB + Mongoose:
```

## API Documentation
### 1. Get All Recipes (Paginated, Sorted by Rating)

E#### ndpoint:
```
GET /api/recipes?page=1&limit=10
```

#### Response:
```
{
  "page": 1,
  "limit": 10,
  "total": 50,
  "data": [
    {
      "id": "64aafc12345",
      "title": "Sweet Potato Pie",
      "cuisine": "Southern Recipes",
      "rating": 4.8,
      "prep_time": 15,
      "cook_time": 100,
      "total_time": 115,
      "description": "Shared from a Southern recipe...",
      "nutrients": {
        "calories": "389 kcal",
        "carbohydrateContent": "48 g",
        "cholesterolContent": "78 mg"
      },
      "serves": "8 servings"
    }
  ]
}
```

### 2. Search Recipes

## Endpoint:
```
GET /api/recipes/search?calories=<=400&title=pie&rating=>=4.5
```

#### Query Parameters:

- `title` → partial match

- `cuisine` → exact match

- `rating` → operators: >=, <=, =

- `total_time` → operators: >=, <=, =

- `calories` → operators: >=, <=, =

#### Response:
```
{
  "data": [
    {
      "id": "64aafc12345",
      "title": "Sweet Potato Pie",
      "cuisine": "Southern Recipes",
      "rating": 4.8,
      "prep_time": 15,
      "cook_time": 100,
      "total_time": 115,
      "description": "Shared from a Southern recipe...",
      "nutrients": {
        "calories": "389 kcal",
        "carbohydrateContent": "48 g",
        "cholesterolContent": "78 mg"
      },
      "serves": "8 servings"
    }
  ]
}
``` 

### API Testing

You can test the API using Postman or `curl`.

Example:
```
curl "http://localhost:5000/api/recipes?page=1&limit=5"
curl "http://localhost:5000/api/recipes/search?rating=>=4.5&title=pie"
```

## Frontend Features

- Displays recipes in a table with columns:

  - Title (truncated if long)

  - Cuisine

   - Rating (stars ⭐⭐⭐⭐⭐)

   - Total Time

    - Serves

- Click row → opens drawer with:

   - Description

    - Total/Cook times

    - Nutrition info (calories, carbs, protein, etc.)

- Supports:

    - Pagination (customizable per page: 15–50) 

    - Cell-level filters (calls /search API)

- Fallback screens:

    - "No results found" when filters return nothing

   - "No data available" if API returns empty
