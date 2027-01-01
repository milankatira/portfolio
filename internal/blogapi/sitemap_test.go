package blogapi

import "testing"

func TestPostSlug(t *testing.T) {
	if got := postSlug(Post{Title: "A New Title", Slug: "old-url"}); got != "old-url" {
		t.Errorf("saved slug: got %q", got)
	}
	if got := postSlug(Post{Title: "Caching in React"}); got != "caching-in-react" {
		t.Errorf("slug from title: got %q", got)
	}
}
