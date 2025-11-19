# Movie Booking System API - MongoDB Aggregation

A complete Express.js API for managing movies, users, and bookings with advanced MongoDB aggregation pipelines using Mongoose.

## 🚀 Features

- **CRUD Operations**: Create movies, register users, and manage bookings
- **Advanced Analytics**: 5 comprehensive aggregation routes using Mongoose pipelines
- **Data Validation**: Robust input validation and error handling
- **Relationship Management**: Ensures bookings only for existing users and movies
- **Performance Optimized**: Indexed collections for better query performance

## 📁 Project Structure

```
q5/
├── server.js              # Main application server
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables
├── models/
│   ├── Movie.js           # Movie schema and model
│   ├── User.js            # User schema and model
│   └── Booking.js         # Booking schema and model
└── routes/
    ├── movies.js          # Movie CRUD routes
    ├── users.js           # User CRUD routes
    ├── bookings.js        # Booking CRUD routes
    └── analytics.js       # Aggregation analytics routes
```

## 🛠 Installation & Setup

1. **Install Dependencies**
   ```bash
   cd q5
   npm install
   ```

2. **Environment Setup**
   ```bash
   # Update .env file with your MongoDB connection string
   MONGODB_URI=mongodb://localhost:27017/movie-booking-system
   PORT=3000
   ```

3. **Start the Server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

4. **Server will run on**: `http://localhost:3000`

## 📡 API Endpoints

### CRUD Routes

#### Movies
- `POST /movies` - Create a movie
- `GET /movies` - Get all movies
- `GET /movies/:id` - Get movie by ID

#### Users
- `POST /users` - Register a user
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID

#### Bookings
- `POST /bookings` - Create a booking (validates user & movie existence)
- `GET /bookings` - Get all bookings
- `PUT /bookings/:id/cancel` - Cancel a booking

### Analytics Routes (Mongoose Aggregation)

#### 1. Movie Bookings Analytics
```
GET /analytics/movie-bookings
```
Returns total bookings and seats booked per movie with popularity metrics.

#### 2. User Bookings History
```
GET /analytics/user-bookings
```
Returns complete booking history for each user with movie details.

#### 3. Top Users
```
GET /analytics/top-users?limit=10
```
Returns top users by total seats booked with loyalty scores.

#### 4. Genre Analytics
```
GET /analytics/genre-bookings
```
Returns total seats booked per genre with popularity metrics.

#### 5. Active Bookings
```
GET /analytics/active-bookings
```
Returns all current active bookings with user and movie details.

#### Bonus: Dashboard Analytics
```
GET /analytics/dashboard
```
Returns comprehensive system statistics and metrics.

## 🔧 Sample API Calls

### Create a Movie
```bash
curl -X POST http://localhost:3000/movies \
  -H "Content-Type: application/json" \
  -d '{
    "_id": "M1",
    "title": "Avengers: Endgame",
    "genre": "Action",
    "releaseYear": 2019,
    "durationMins": 181
  }'
```

### Register a User
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "_id": "U1",
    "name": "John Doe",
    "email": "john@example.com"
  }'
```

### Create a Booking
```bash
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "_id": "B1",
    "userId": "U1",
    "movieId": "M1",
    "seats": 2
  }'
```

### Get Movie Analytics
```bash
curl http://localhost:3000/analytics/movie-bookings
```

## 📊 Sample Data for Testing

### Movies
```json
[
  {
    "_id": "M1",
    "title": "Avengers: Endgame",
    "genre": "Action",
    "releaseYear": 2019,
    "durationMins": 181
  },
  {
    "_id": "M2",
    "title": "The Dark Knight",
    "genre": "Action",
    "releaseYear": 2008,
    "durationMins": 152
  },
  {
    "_id": "M3",
    "title": "Inception",
    "genre": "Sci-Fi",
    "releaseYear": 2010,
    "durationMins": 148
  }
]
```

### Users
```json
[
  {
    "_id": "U1",
    "name": "John Doe",
    "email": "john@example.com"
  },
  {
    "_id": "U2",
    "name": "Jane Smith",
    "email": "jane@example.com"
  }
]
```

### Bookings
```json
[
  {
    "_id": "B1",
    "userId": "U1",
    "movieId": "M1",
    "seats": 2,
    "status": "Booked"
  },
  {
    "_id": "B2",
    "userId": "U2",
    "movieId": "M2",
    "seats": 1,
    "status": "Booked"
  }
]
```

## 🧩 MongoDB Aggregation Features Used

- **$lookup**: Join collections (users, movies, bookings)
- **$unwind**: Deconstruct arrays from lookup operations
- **$group**: Group documents and calculate aggregates
- **$project**: Shape output documents and calculate fields
- **$match**: Filter documents based on conditions
- **$sort**: Sort results by specified fields
- **$limit**: Limit number of results returned
- **$addToSet**: Create arrays of unique values
- **$push**: Create arrays with all values
- **$cond**: Conditional expressions for calculations
- **$sum, $avg, $max, $min**: Mathematical aggregation operators

## ✅ Validation & Error Handling

- **Input Validation**: All required fields validated
- **Reference Integrity**: Bookings validate user and movie existence
- **Duplicate Prevention**: Prevents duplicate IDs and emails
- **Error Responses**: Proper HTTP status codes (200, 201, 400, 404, 500)
- **Detailed Error Messages**: Clear error descriptions for debugging

## 📈 Performance Features

- **Database Indexes**: Optimized queries with proper indexing
- **Aggregation Pipelines**: Efficient data processing on database level
- **Connection Pooling**: Mongoose connection optimization
- **Error Logging**: Comprehensive error logging for debugging

## 🎯 Business Intelligence Features

- **Movie Performance**: Track booking rates and popularity
- **User Analytics**: Identify top customers and booking patterns
- **Genre Insights**: Understand content preferences
- **Revenue Tracking**: Monitor seat bookings and cancellations
- **Loyalty Metrics**: Calculate user engagement scores

This API demonstrates production-ready MongoDB aggregation techniques with proper error handling, validation, and business intelligence capabilities.
