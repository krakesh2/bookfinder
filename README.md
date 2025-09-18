# Book Finder
A small React app to search books using the Open Library Search API.


## Features
- Search by title (required), optional filters for author, first publish year, and language code.
- Shows cover images when available using Open Library cover service.
- Pagination using the `page` parameter.
- Click a result to view more details and link to Open Library.


## Run locally
1. `npm install`
2. `npm start`


Open http://localhost:3000


## Deploy
- Paste the files into CodeSandbox or StackBlitz (React template) and it will run.


## Notes
- The Open Library API is public and does not require authentication. For heavy usage, respect rate limits.
- The app avoids fetching until at least one search field is filled to limit large queries.
```"# bookfinder" 
"# bookfinder" 
