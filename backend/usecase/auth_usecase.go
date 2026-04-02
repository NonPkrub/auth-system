package usecase

import (
	"github.com/project/backend/domain"
	"github.com/project/backend/domain/dto"
	"github.com/project/backend/domain/entity"
	"github.com/project/backend/domain/port"
	"golang.org/x/crypto/bcrypt"
)

// AuthUsecase รู้จักแค่ port interfaces — ไม่รู้จัก gorm, fiber, หรือ jwt lib
type AuthUsecase struct {
	userRepo     port.UserRepository
	tokenService port.TokenService
}

func NewAuthUsecase(userRepo port.UserRepository, tokenService port.TokenService) *AuthUsecase {
	return &AuthUsecase{
		userRepo:     userRepo,
		tokenService: tokenService,
	}
}

func (uc *AuthUsecase) Register(req *dto.RegisterRequest) error {

	if len(req.Username) < 3 {
		return domain.ErrInvalidUsername
	}
	if len(req.Password) < 6 {
		return domain.ErrWeakPassword
	}
	if req.Password != req.ConfirmPassword {
		return domain.ErrPasswordMismatch
	}

	// Check duplicate
	existing, _ := uc.userRepo.FindByUsername(req.Username)
	if existing != nil {
		return domain.ErrUserAlreadyExists
	}

	// Hash password
	hashed, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	user := &entity.User{
		Username: req.Username,
		Password: string(hashed),
	}

	return uc.userRepo.Create(user)
}

func (uc *AuthUsecase) Login(req *dto.LoginRequest) (*dto.AuthResponse, error) {
	user, err := uc.userRepo.FindByUsername(req.Username)
	if err != nil || user == nil {
		return nil, domain.ErrInvalidCredentials
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		return nil, domain.ErrInvalidCredentials
	}

	token, err := uc.tokenService.Generate(user)
	if err != nil {
		return nil, err
	}

	return &dto.AuthResponse{
		Token:    token,
		Username: user.Username,
	}, nil
}
