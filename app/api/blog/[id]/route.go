package route

import (
	"net/http"

	"github.com/milankatira/portfolio/internal/blogapi"
)

// GET /api/blog/:id — one post, matched by exact (case-insensitive) title.
func GET(w http.ResponseWriter, r *http.Request) {
	blogapi.BlogByTitle(w, r, r.PathValue("id"))
}
