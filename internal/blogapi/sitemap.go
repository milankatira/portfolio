package blogapi

import (
	"bytes"
	"compress/gzip"
	"encoding/xml"
	"fmt"
	"net/http"
	"net/url"
	"strings"
)

const siteURL = "https://milankatira.com"

// projectSlugs must stay in sync with the slugs in data/projects.ts.
var projectSlugs = []string{"pingpanda", "uptime", "feedspark", "shipright", "usepopup"}

type sitemapEntry struct {
	path       string
	changefreq string
	priority   float64
}

// postSlug mirrors lib/blog.ts: the saved slug, or one built from the title.
func postSlug(p Post) string {
	if p.Slug != "" {
		return p.Slug
	}
	return toSlug(p.Title)
}

// toSlug mirrors utils/slug.ts: lower-case, whitespace runs become "-".
func toSlug(s string) string {
	return strings.Join(strings.Fields(strings.ToLower(s)), "-")
}

// Sitemap handles GET /api/sitemap: a gzipped sitemap of the home page,
// the blog index, every blog post and every project page.
func Sitemap(w http.ResponseWriter, r *http.Request) {
	posts, err := listPosts(r)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	entries := []sitemapEntry{
		{"/", "yearly", 1},
		{"/blog", "weekly", 0.5},
	}
	for _, p := range posts {
		entries = append(entries, sitemapEntry{"/blog/" + url.PathEscape(postSlug(p)), "weekly", 0.8})
	}
	for _, slug := range projectSlugs {
		entries = append(entries, sitemapEntry{"/project-details/" + slug, "monthly", 0.7})
	}

	var body bytes.Buffer
	body.WriteString(`<?xml version="1.0" encoding="UTF-8"?>`)
	body.WriteString(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`)
	for _, e := range entries {
		body.WriteString("<url><loc>")
		_ = xml.EscapeText(&body, []byte(siteURL+e.path))
		fmt.Fprintf(&body, "</loc><changefreq>%s</changefreq><priority>%.1f</priority></url>", e.changefreq, e.priority)
	}
	body.WriteString("</urlset>")

	var gz bytes.Buffer
	zw := gzip.NewWriter(&gz)
	_, _ = zw.Write(body.Bytes())
	_ = zw.Close()

	w.Header().Set("Content-Type", "application/xml")
	w.Header().Set("Content-Encoding", "gzip")
	// Next.js prerendered this route; let the CDN cache it for an hour instead.
	w.Header().Set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(gz.Bytes())
}
