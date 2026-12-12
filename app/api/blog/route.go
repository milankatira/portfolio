package route

import (
	"net/http"

	"github.com/milankatira/portfolio/internal/blogapi"
)

// GET /api/blog — all posts, newest first.
func GET(w http.ResponseWriter, r *http.Request) {
	blogapi.BlogList(w, r)
}
