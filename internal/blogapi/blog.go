package blogapi

import (
	"encoding/json"
	"errors"
	"net/http"
	"regexp"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

// jsTime marshals like JavaScript's Date#toISOString (millisecond precision, UTC).
type jsTime time.Time

func (t jsTime) MarshalJSON() ([]byte, error) {
	return []byte(`"` + time.Time(t).UTC().Format("2006-01-02T15:04:05.000Z") + `"`), nil
}

// Post matches the mongoose BlogPost schema.
type Post struct {
	ID        bson.ObjectID `bson:"_id" json:"_id"`
	Title     string        `bson:"title" json:"title"`
	Slug      string        `bson:"slug" json:"slug,omitempty"`
	Excerpt   string        `bson:"excerpt" json:"excerpt"`
	Content   string        `bson:"content" json:"content"`
	Thumbnail string        `bson:"thumbnail" json:"thumbnail"`
	Tags      []string      `bson:"tags" json:"tags"`
	IsPublic  bool          `bson:"isPublic" json:"isPublic"`
	CreatedAt *jsTime       `bson:"createdAt" json:"createdAt,omitempty"`
	UpdatedAt *jsTime       `bson:"updatedAt" json:"updatedAt,omitempty"`
	V         *int32        `bson:"__v,omitempty" json:"__v,omitempty"`
}

type rawPost struct {
	ID        bson.ObjectID `bson:"_id"`
	Title     string        `bson:"title"`
	Slug      string        `bson:"slug"`
	Excerpt   string        `bson:"excerpt"`
	Content   string        `bson:"content"`
	Thumbnail string        `bson:"thumbnail"`
	Tags      []string      `bson:"tags"`
	IsPublic  bool          `bson:"isPublic"`
	CreatedAt *time.Time    `bson:"createdAt"`
	UpdatedAt *time.Time    `bson:"updatedAt"`
	V         *int32        `bson:"__v,omitempty"`
}

func (r rawPost) toPost() Post {
	p := Post{
		ID: r.ID, Title: r.Title, Slug: r.Slug, Excerpt: r.Excerpt, Content: r.Content,
		Thumbnail: r.Thumbnail, Tags: r.Tags, IsPublic: r.IsPublic, V: r.V,
	}
	if p.Tags == nil {
		p.Tags = []string{}
	}
	if r.CreatedAt != nil {
		t := jsTime(*r.CreatedAt)
		p.CreatedAt = &t
	}
	if r.UpdatedAt != nil {
		t := jsTime(*r.UpdatedAt)
		p.UpdatedAt = &t
	}
	return p
}

var listProjection = bson.D{
	{Key: "title", Value: 1}, {Key: "slug", Value: 1}, {Key: "thumbnail", Value: 1}, {Key: "_id", Value: 1},
	{Key: "content", Value: 1}, {Key: "excerpt", Value: 1}, {Key: "tags", Value: 1},
	{Key: "isPublic", Value: 1}, {Key: "createdAt", Value: 1}, {Key: "updatedAt", Value: 1},
}

// listPosts returns all public posts, newest first.
func listPosts(r *http.Request) ([]Post, error) {
	coll, err := collection()
	if err != nil {
		return nil, err
	}
	ctx, cancel := queryCtx(r.Context())
	defer cancel()
	cur, err := coll.Find(ctx, bson.D{{Key: "isPublic", Value: true}}, options.Find().
		SetProjection(listProjection).
		SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		return nil, err
	}
	var raws []rawPost
	if err := cur.All(ctx, &raws); err != nil {
		return nil, err
	}
	posts := make([]Post, len(raws))
	for i, rp := range raws {
		posts[i] = rp.toPost()
	}
	return posts, nil
}

// BlogList handles GET /api/blog.
func BlogList(w http.ResponseWriter, r *http.Request) {
	posts, err := listPosts(r)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, posts)
}

// BlogByTitle handles GET /api/blog/{id}, where id is the post title
// (matched exactly, case-insensitive). Drafts are reported as not found.
func BlogByTitle(w http.ResponseWriter, r *http.Request, id string) {
	title := strings.TrimSpace(id)
	if title == "" {
		writeJSON(w, http.StatusNotFound, map[string]string{"message": "Blog post not found"})
		return
	}
	coll, err := collection()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"message": err.Error()})
		return
	}
	ctx, cancel := queryCtx(r.Context())
	defer cancel()
	var raw rawPost
	err = coll.FindOne(ctx, bson.D{{Key: "title", Value: bson.Regex{
		Pattern: "^" + regexp.QuoteMeta(title) + "$", Options: "i",
	}}, {Key: "isPublic", Value: true}}).Decode(&raw)
	if errors.Is(err, mongo.ErrNoDocuments) {
		writeJSON(w, http.StatusNotFound, map[string]string{"message": "Blog post not found"})
		return
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"message": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, raw.toPost())
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	if status == http.StatusOK {
		// Same CDN policy as the sitemap; errors and 404s stay uncached.
		w.Header().Set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400")
	}
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
