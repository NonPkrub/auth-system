package http

import (
	"github.com/gofiber/fiber/v2"
	"github.com/project/backend/adapter/http/handler"
	"github.com/project/backend/adapter/http/middleware"
	_ "github.com/project/backend/docs"
	fiberSwagger "github.com/swaggo/fiber-swagger"
)

func SetupRoutes(app *fiber.App, authHandler *handler.AuthHandler, userHandler *handler.UserHandler) {
	app.Get("/docs", func(c *fiber.Ctx) error {
		return c.Redirect("/docs/index.html", 301)
	})
	app.Get("/docs/*", fiberSwagger.WrapHandler)

	api := app.Group("/api")

	// Auth routes (public)
	auth := api.Group("/auth")
	auth.Post("/register", authHandler.Register)
	auth.Post("/login", authHandler.Login)

	// Protected routes
	user := api.Group("/user", middleware.Protected())
	user.Get("/me", userHandler.GetMe)
}
