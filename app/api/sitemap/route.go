package route

import (
	"net/http"

	"github.com/milankatira/portfolio/internal/blogapi"
)

// GET /api/sitemap — gzipped sitemap.xml.
func GET(w http.ResponseWriter, r *http.Request) {
	blogapi.Sitemap(w, r)
}
