package main

import (
	"log"
	"os"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/joho/godotenv"

	"github.com/project/backend/adapter/http/handler"
	jwtadapter "github.com/project/backend/adapter/jwt"
	"github.com/project/backend/adapter/postgres"
	"github.com/project/backend/config"
	"github.com/project/backend/usecase"

	httpadapter "github.com/project/backend/adapter/http"
)

// @title           Auth API
// @version         1.0
// @description     Authentication API with JWT
// @host            localhost:8080
// @BasePath        /api
// @securityDefinitions.apikey BearerAuth
// @in              header
// @name            Authorization
func main() {

	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// รอ DB พร้อม (Docker startup)
	time.Sleep(3 * time.Second)

	db := config.NewDB()

	//  Adapters
	userRepo := postgres.NewUserRepo(db)
	tokenSvc := jwtadapter.NewTokenService()

	//  Usecases
	authUsecase := usecase.NewAuthUsecase(userRepo, tokenSvc)

	//  HTTP Handlers
	authHandler := handler.NewAuthHandler(authUsecase)
	userHandler := handler.NewUserHandler()

	app := fiber.New(fiber.Config{
		AppName: "Auth API v2.0",
	})

	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, PUT, DELETE, OPTIONS",
	}))

	httpadapter.SetupRoutes(app, authHandler, userHandler)

	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server running on port %s", port)
	log.Fatal(app.Listen(":" + port))
}
