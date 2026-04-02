package postgres

import (
	"errors"
	"time"

	"github.com/project/backend/domain/entity"
	"gorm.io/gorm"
)

type userModel struct {
	ID        uint      `gorm:"primaryKey;autoIncrement"`
	Username  string    `gorm:"uniqueIndex;not null;size:100"`
	Password  string    `gorm:"not null;size:255"`
	CreatedAt time.Time `gorm:"autoCreateTime"`
}

func (userModel) TableName() string { return "users" }

type UserRepo struct {
	db *gorm.DB
}

func NewUserRepo(db *gorm.DB) *UserRepo {
	db.AutoMigrate(&userModel{})
	return &UserRepo{db: db}
}

func (r *UserRepo) FindByUsername(username string) (*entity.User, error) {
	var m userModel
	result := r.db.Where("username = ?", username).First(&m)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if result.Error != nil {
		return nil, result.Error
	}
	return toEntity(&m), nil
}

func (r *UserRepo) Create(user *entity.User) error {
	m := &userModel{
		Username: user.Username,
		Password: user.Password,
	}
	return r.db.Create(m).Error
}

func toEntity(m *userModel) *entity.User {
	return &entity.User{
		ID:       m.ID,
		Username: m.Username,
		Password: m.Password,
	}
}
