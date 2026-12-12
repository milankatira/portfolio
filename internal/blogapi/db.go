// Package blogapi holds the shared code behind the Go route handlers
// in app/api/blog and app/api/sitemap (Next.js route.go convention).
package blogapi

import (
	"context"
	"errors"
	"net/url"
	"os"
	"strings"
	"sync"
	"time"

	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

var (
	clientOnce sync.Once
	client     *mongo.Client
	clientErr  error
	dbName     string
)

// mongoURL reads the same env var the Next.js app uses.
func mongoURL() string {
	if v := os.Getenv("MONGO_URL"); v != "" {
		return v
	}
	return os.Getenv("NEXT_PUBLIC_MONGO_URL")
}

// collection returns the blogposts collection, connecting once per process
// (reused across warm serverless invocations, like the cached mongoose conn).
func collection() (*mongo.Collection, error) {
	clientOnce.Do(func() {
		uri := mongoURL()
		if uri == "" {
			clientErr = errors.New("please define the NEXT_PUBLIC_MONGO_URL environment variable")
			return
		}
		dbName = databaseFromURI(uri)
		client, clientErr = mongo.Connect(options.Client().
			ApplyURI(uri).
			SetServerSelectionTimeout(10 * time.Second))
	})
	if clientErr != nil {
		return nil, clientErr
	}
	// Mongoose pluralises the "BlogPost" model to "blogposts".
	return client.Database(dbName).Collection("blogposts"), nil
}

// databaseFromURI mirrors mongoose: the path segment of the URI, or "test".
func databaseFromURI(uri string) string {
	u, err := url.Parse(uri)
	if err == nil {
		if name := strings.Trim(u.Path, "/"); name != "" {
			return name
		}
	}
	return "test"
}

func queryCtx(parent context.Context) (context.Context, context.CancelFunc) {
	return context.WithTimeout(parent, 15*time.Second)
}
