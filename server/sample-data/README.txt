SAMPLE DATA FOR MONGODB ATLAS
=============================
userinfos.json  -> 5 documents  -> collection  userinfos
items.json      -> 6 documents  -> collection  items
Database name:  campusLostFoundDb  (must be the same as DB_NAME in server/.env)

All 5 users have the password:  password123   (the file stores it already hashed with bcrypt)
Demo login:  student@university.edu / password123

OPTION 1 - Atlas website (no tools needed)
  1. Database -> Browse Collections -> Create Database
     Database name: campusLostFoundDb   Collection name: userinfos
  2. Open the collection -> Insert Document -> switch to the JSON view ({ }),
     delete the sample text, paste the WHOLE content of userinfos.json (it starts with [ and ends with ]) -> Insert.
  3. In the same database: Create Collection named  items , and paste items.json the same way.
  (If your Atlas screen has Add Data -> Import JSON or CSV file, you can upload the two files instead.)

OPTION 2 - MongoDB Compass
  Connect with your connection string, open the collection, Add Data -> Import JSON file.

OPTION 3 - mongoimport (MongoDB Database Tools), run inside the server folder
  mongoimport --uri "mongodb+srv://<user>:<password>@<cluster-host>/campusLostFoundDb" --collection userinfos --jsonArray --file sample-data/userinfos.json
  mongoimport --uri "mongodb+srv://<user>:<password>@<cluster-host>/campusLostFoundDb" --collection items --jsonArray --file sample-data/items.json

OPTION 4 - the seed script (no files needed)
  cd server
  npm run seed          (creates the same data; it deletes both collections first)

Do not import the files twice: the users have a unique email, and the items would be duplicated.

CAMPUS LOCATION
  The sample items are placed around a default centre (about Shinas). To place them on your campus
  BEFORE importing items.json, run (inside the server folder):
      node sample-data/set-location.js <latitude> <longitude>
  The numbers come from Google Maps: right-click the middle of the campus and click the numbers
  at the top of the menu. For "npm run seed", write the same numbers in server/.env (CAMPUS_LAT, CAMPUS_LNG).
